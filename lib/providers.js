// 免费翻译源封装：有道(suggest/jsonapi/dictvoice) + Free Dictionary + Google + MyMemory
// 全部无需 API Key。所有请求带超时，由 background.js 统一调用。

const TIMEOUT = 6000;

async function fetchJSON(url, opts = {}, timeout = TIMEOUT) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// ---------- 有道：中文释义 ----------
// 返回 [{entry, explain}]，explain 形如 "n. 弹性，弹力；灵活性"
export async function youdaoSuggest(word) {
  const url = `https://dict.youdao.com/suggest?num=5&ver=3.0&doctype=json&cache=true&le=en&q=${encodeURIComponent(word)}`;
  const d = await fetchJSON(url, {}, 5000);
  const entries = d?.data?.entries || [];
  return entries.filter(e => e.entry && e.explain).map(e => ({ entry: e.entry, explain: e.explain }));
}

// ---------- 有道：英美音标（备选音标源）----------
export async function youdaoPhonetic(word) {
  const url = `https://dict.youdao.com/jsonapi?jsonv=2&q=${encodeURIComponent(word)}`;
  const d = await fetchJSON(url, {}, 5000);
  const w = d?.simple?.word?.[0];
  if (!w) return null;
  return { us: w.usphone || '', uk: w.ukphone || '' };
}

// 有道真人发音：type=1 英音 type=2 美音（实测稳定返回 audio/mpeg）
export function youdaoVoice(word, type) {
  return `https://dict.youdao.com/dictvoice?type=${type}&audio=${encodeURIComponent(word)}`;
}

// ---------- Free Dictionary API：音标 + 英文释义 + 音频 ----------
export async function freeDict(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const d = await fetchJSON(url, {}, TIMEOUT);
  if (!Array.isArray(d) || !d.length) return null;
  const e = d[0];
  const phonetics = e.phonetics || [];
  let audioUk = '', audioUs = '';
  for (const p of phonetics) {
    const a = (p.audio || '').toLowerCase();
    if (a.endsWith('-uk.mp3') && !audioUk) audioUk = p.audio;
    if (a.endsWith('-us.mp3') && !audioUs) audioUs = p.audio;
  }
  const phonetic = e.phonetic || (phonetics.find(p => p.text) || {}).text || '';
  const meanings = (e.meanings || []).slice(0, 4).map(m => ({
    pos: m.partOfSpeech || '',
    defs: (m.definitions || []).slice(0, 2).map(x => ({ def: x.definition || '', example: x.example || '' }))
  }));
  return { phonetic, audioUk, audioUs, meanings };
}

// ---------- Google 非官方接口（整句）----------
export async function googleTranslate(text) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;
  const d = await fetchJSON(url, {}, 4000); // 国内多数不可达，超时收紧快速回退
  const segs = d?.[0] || [];
  const out = segs.map(s => s?.[0] || '').join('').trim();
  if (!out) throw new Error('Google 返回为空');
  return out;
}

// ---------- MyMemory（整句，匿名每日 5000 字符）----------
const MEM_CHUNK = 400;

// 单次请求限 500 字节，长文本按句边界切块
function splitChunks(text) {
  if (text.length <= MEM_CHUNK) return [text];
  const parts = text.split(/(?<=[.!?])\s+/);
  const chunks = [];
  let cur = '';
  for (const p of parts) {
    if (cur && (cur + ' ' + p).trim().length > MEM_CHUNK) {
      chunks.push(cur.trim());
      cur = p;
    } else {
      cur = (cur ? cur + ' ' : '') + p;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks;
}

export async function myMemoryTranslate(text) {
  const chunks = splitChunks(text);
  const outs = [];
  for (const c of chunks) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=en|zh-CN`;
    const d = await fetchJSON(url, {}, 9000);
    const t = d?.responseData?.translatedText;
    if (d?.responseStatus !== 200 || !t) throw new Error(d?.responseDetails || 'MyMemory 错误');
    if (/MYMEMORY WARNING/i.test(t)) throw new Error('MyMemory 当日配额已用完');
    outs.push(t);
  }
  return outs.join(' ').trim();
}

export default {
  youdaoSuggest, youdaoPhonetic, youdaoVoice,
  freeDict, googleTranslate, myMemoryTranslate
};
