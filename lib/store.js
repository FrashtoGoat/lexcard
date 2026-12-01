// chrome.storage.local 封装：设置 / 生词本 / 翻译历史
// 被 background.js(service worker) 与 popup、options 页共用（ES module）

const SETTINGS_KEY = 'settings';
const WORDS_KEY = 'words';
const HISTORY_KEY = 'history';
const HISTORY_MAX = 50;
const WORDS_MAX = 1000;

export const DEFAULT_SETTINGS = {
  autoTranslate: true,      // 划词后自动弹出翻译卡片
  translateSentence: true,  // 允许翻译整句/短语（关闭则只翻单词）
  useYoudao: true,          // 有道：中文释义 + 音标
  useFreeDict: true,        // Free Dictionary：音标 + 英文释义
  useGoogle: false,         // Google 非官方接口：默认关闭（ToS 合规），设置页可开启；关闭时整句走 MyMemory
  blacklist: []             // 不启用的域名列表
};

// ---------- 设置 ----------
export async function getSettings() {
  const obj = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(obj[SETTINGS_KEY] || {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

// ---------- 生词本 ----------
export async function getWords() {
  const obj = await chrome.storage.local.get(WORDS_KEY);
  return obj[WORDS_KEY] || [];
}

export async function addWord(item) {
  const words = await getWords();
  const i = words.findIndex(w => w.word.toLowerCase() === item.word.toLowerCase());
  if (i >= 0) words.splice(i, 1); // 已存在则置顶
  words.unshift({ ...item, ts: Date.now() });
  await chrome.storage.local.set({ [WORDS_KEY]: words.slice(0, WORDS_MAX) });
  return words;
}

export async function removeWord(word) {
  const words = (await getWords()).filter(w => w.word !== word);
  await chrome.storage.local.set({ [WORDS_KEY]: words });
  return words;
}

export async function clearWords() {
  await chrome.storage.local.set({ [WORDS_KEY]: [] });
}

// ---------- 翻译历史 ----------
export async function getHistory() {
  const obj = await chrome.storage.local.get(HISTORY_KEY);
  return obj[HISTORY_KEY] || [];
}

export async function pushHistory(rec) {
  let history = await getHistory();
  history = history.filter(h => h.text !== rec.text); // 同文本去重置顶
  history.unshift({ ...rec, ts: Date.now() });
  await chrome.storage.local.set({ [HISTORY_KEY]: history.slice(0, HISTORY_MAX) });
}

export async function clearHistory() {
  await chrome.storage.local.set({ [HISTORY_KEY]: [] });
}
