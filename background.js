// Service Worker：统一处理翻译请求（免 CORS）、生词收藏、发音播放(offscreen)
import providers from './lib/providers.js';
import * as store from './lib/store.js';

// ---------- LRU 缓存 ----------
const cache = new Map(); // key(text) -> result
const CACHE_MAX = 120;

function cacheGet(key) {
  if (!cache.has(key)) return undefined;
  const v = cache.get(key);
  cache.delete(key);
  cache.set(key, v); // 移到末尾 = 最近使用
  return v;
}
function cacheSet(key, val) {
  cache.set(key, val);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value); // 淘汰最旧
}

// ---------- Google 熔断器：连续失败 2 次 → 跳过 10 分钟 ----------
const googleBreaker = { fails: 0, skipUntil: 0 };

const WORD_RE = /^[A-Za-z][A-Za-z0-9'’\-\.]{0,60}$/; // 单词（含 covid-19、it's 等）

// ---------- 消息入口 ----------
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  handleMessage(msg)
    .then(sendResponse)
    .catch(err => sendResponse({ error: String((err && err.message) || err) }));
  return true; // 异步响应
});

async function handleMessage(msg) {
  switch (msg?.type) {
    case 'translate': return translate(msg.text);
    case 'addWord':   return store.addWord(msg.item);
    case 'removeWord':return store.removeWord(msg.word);
    case 'playAudio': return playAudio(msg.url);
    default:          return undefined; // '_audio' 等 offscreen 广播不处理
  }
}

// ---------- 翻译 ----------
async function translate(text) {
  const t = (text || '').trim().replace(/\s+/g, ' ').slice(0, 2000);
  if (!t) return { error: '未选中内容' };

  const cached = cacheGet(t);
  if (cached) return cached;

  const settings = await store.getSettings();
  const result = WORD_RE.test(t)
    ? await translateWord(t, settings)
    : await translateSentence(t, settings);

  if (result && !result.error) {
    cacheSet(t, result);
    const zhText = result.mode === 'word'
      ? (result.zhLines || []).join(' / ')
      : result.zh;
    store.pushHistory({
      text: result.mode === 'word' ? result.word : result.text,
      zh: zhText || '',
      mode: result.mode,
      source: result.source || ''
    }).catch(() => {});
  }
  return result;
}

async function safe(fn, fallback = null) {
  try { return await fn(); } catch { return fallback; }
}

// 单词管线：有道释义 + 有道/FreeDict 音标 + dictvoice 发音
async function translateWord(word, s) {
  const lw = word.toLowerCase();

  const [zh, fd] = await Promise.all([
    s.useYoudao ? safe(() => providers.youdaoSuggest(lw)) : Promise.resolve(null),
    s.useFreeDict ? safe(() => providers.freeDict(lw)) : Promise.resolve(null)
  ]);

  // 释义：优先取完全匹配词条。
  // 连字符复合词（human-in-the-loop 等）词典查不到时会返回拆词后的无关释义，
  // 此时必须整条丢弃，转整句管线按短语翻译。
  const exact = (zh || []).filter(e => e.entry.toLowerCase() === lw);
  let zhLines = [];
  let compoundNoExact = false;
  if (zh && zh.length) {
    if (exact.length) {
      zhLines = exact.map(e => e.explain).filter(Boolean);
    } else if (word.includes('-')) {
      compoundNoExact = true;
    } else {
      zhLines = zh.map(e => e.explain).filter(Boolean);
    }
  }

  // 音标：FreeDict 优先，缺失时用有道补充
  let phonetic = fd?.phonetic || '';
  let phoneticUk = '', phoneticUs = '';
  if (!phonetic || !phonetic.includes('/')) phonetic = phonetic ? `/${phonetic.replace(/^\/|\/$/g, '')}/` : '';
  if (s.useYoudao && (!phoneticUs || !phoneticUk)) {
    const yp = await safe(() => providers.youdaoPhonetic(lw));
    if (yp) {
      phoneticUk = yp.uk && `/${yp.uk}/`;
      phoneticUs = yp.us && `/${yp.us}/`;
    }
  }
  if (!phonetic && (phoneticUk || phoneticUs)) {
    phonetic = phoneticUs || phoneticUk;
  }

  const enMeanings = fd?.meanings || [];

  if (compoundNoExact || (!zhLines.length && !enMeanings.length && !phonetic)) {
    // 连字符复合词无完全匹配，或词典源全失败 → 整句管线兜底（短语也能翻）
    const fb = await translateSentence(word, s).catch(() => null);
    if (fb && fb.zh) {
      return {
        mode: 'word', word: lw, phonetic: '', phoneticUk: '', phoneticUs: '',
        audio: voiceUrls(lw), zhLines: [fb.zh], enMeanings: [],
        source: `${fb.source}（词典源回退）`
      };
    }
    return { error: '所有翻译源均失败，请稍后重试' };
  }

  return {
    mode: 'word',
    word: lw,
    phonetic,
    phoneticUk, phoneticUs,
    audio: voiceUrls(lw),
    fdAudio: { uk: fd?.audioUk || '', us: fd?.audioUs || '' },
    zhLines,
    enMeanings,
    source: [zh && zh.length ? '有道' : null, enMeanings.length ? 'FreeDictionary' : null].filter(Boolean).join(' + ')
  };
}

function voiceUrls(word) {
  return { uk: providers.youdaoVoice(word, 1), us: providers.youdaoVoice(word, 2) };
}

// 整句管线：Google（熔断保护）→ MyMemory
async function translateSentence(t, s) {
  if (!s.translateSentence) return { error: '整句/短语翻译已在设置中关闭' };
  const text = t.slice(0, 1200);

  if (s.useGoogle && Date.now() >= googleBreaker.skipUntil) {
    try {
      const zh = await providers.googleTranslate(text);
      return { mode: 'sentence', text, zh, source: 'Google' };
    } catch {
      googleBreaker.fails++;
      if (googleBreaker.fails >= 2) {
        googleBreaker.skipUntil = Date.now() + 10 * 60 * 1000;
        googleBreaker.fails = 0;
      }
    }
  }

  const zh = await providers.myMemoryTranslate(text); // 抛错由上层转 error
  return { mode: 'sentence', text, zh, source: 'MyMemory' };
}

// ---------- 发音：offscreen 文档播放（绕过页面 CSP 对 media 的限制）----------
let creatingOffscreen = null;

async function ensureOffscreen() {
  try {
    const has = typeof chrome.offscreen.hasDocument === 'function'
      ? await chrome.offscreen.hasDocument()
      : false;
    if (has) return;
  } catch { /* hasDocument 不可用时靠下方 catch 兜底 */ }
  if (!creatingOffscreen) {
    creatingOffscreen = chrome.offscreen.createDocument({
      url: 'offscreen/offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: '播放划词翻译的单词发音'
    }).finally(() => { creatingOffscreen = null; });
  }
  try {
    await creatingOffscreen;
  } catch (e) {
    // "Only a single offscreen document..." 说明已存在，忽略
    if (!/single offscreen/i.test(String(e))) throw e;
  }
}

async function playAudio(url) {
  if (!url) return;
  await ensureOffscreen();
  await chrome.runtime.sendMessage({ type: '_audio', action: 'play', url }).catch(() => {});
}
