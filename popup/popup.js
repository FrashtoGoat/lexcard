// 生词本 / 翻译历史面板
import { getWords, removeWord, clearWords, getHistory, clearHistory } from '../lib/store.js';

const $ = sel => document.querySelector(sel);

const voiceUrl = (word, type) =>
  `https://dict.youdao.com/dictvoice?type=${type}&audio=${encodeURIComponent(word)}`;

// ---------- Tab 切换 ----------
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
    $('#tab-words').classList.toggle('hidden', btn.dataset.tab !== 'words');
    $('#tab-history').classList.toggle('hidden', btn.dataset.tab !== 'history');
  });
});

$('#openOptions').addEventListener('click', () => chrome.runtime.openOptionsPage());

function play(url) {
  try {
    const a = new Audio(url);
    const p = a.play();
    if (p && p.catch) p.catch(() => chrome.runtime.sendMessage({ type: 'playAudio', url }).catch(() => {}));
  } catch {
    chrome.runtime.sendMessage({ type: 'playAudio', url }).catch(() => {});
  }
}

function fmtTime(ts) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { return false; }
}

// ---------- 生词本 ----------
async function renderWords() {
  const words = await getWords();
  $('#wordCount').textContent = `共 ${words.length} 词`;
  $('#wordsEmpty').classList.toggle('hidden', words.length > 0);
  const list = $('#wordList');
  list.innerHTML = '';
  for (const w of words) {
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `
      <div class="row1">
        <span class="w"></span>
        <span class="phon"></span>
        <button class="act speak" title="发音">🔊</button>
        <button class="act copy" title="复制">📋</button>
        <button class="act del" title="删除">✕</button>
      </div>
      <div class="zh"></div>`;
    li.querySelector('.w').textContent = w.word;
    li.querySelector('.phon').textContent = w.phonetic || '';
    li.querySelector('.zh').textContent = w.zh || '';
    li.querySelector('.speak').addEventListener('click', () => play(voiceUrl(w.word, 2)));
    li.querySelector('.copy').addEventListener('click', async e => {
      const ok = await copyText(`${w.word}  ${w.zh || ''}`);
      e.target.textContent = ok ? '✓' : '📋';
      setTimeout(() => { e.target.textContent = '📋'; }, 900);
    });
    li.querySelector('.del').addEventListener('click', async () => {
      await removeWord(w.word);
      renderWords();
    });
    list.appendChild(li);
  }
}

$('#exportWords').addEventListener('click', async () => {
  const words = await getWords();
  if (!words.length) return;
  const lines = words.map(w =>
    `${w.word}\t${w.phonetic || ''}\t${(w.zh || '').replace(/\t/g, ' ')}\t${new Date(w.ts).toLocaleString()}`
  ).join('\n');
  const blob = new Blob(['\ufeff' + `word\tphonetic\t中文\t收藏时间\n` + lines], { type: 'text/tab-separated-values;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `wordbook_${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

$('#clearWords').addEventListener('click', async () => {
  if (!confirm('清空全部生词？')) return;
  await clearWords();
  renderWords();
});

// ---------- 历史 ----------
async function renderHistory() {
  const history = await getHistory();
  $('#histCount').textContent = `最近 ${history.length} 条`;
  $('#historyEmpty').classList.toggle('hidden', history.length > 0);
  const list = $('#historyList');
  list.innerHTML = '';
  for (const h of history) {
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `
      <div class="row1">
        <span class="w"></span>
        <span class="src-tag"></span>
        <span class="spacer"></span>
        <button class="act copy" title="复制译文">📋</button>
      </div>
      <div class="zh"></div>
      <div class="meta"></div>`;
    li.querySelector('.w').textContent = h.text;
    li.querySelector('.w').style.cssText = 'flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;';
    li.querySelector('.src-tag').textContent = h.source || h.mode || '';
    li.querySelector('.zh').textContent = h.zh || '';
    li.querySelector('.meta').textContent = fmtTime(h.ts);
    li.querySelector('.copy').addEventListener('click', async e => {
      const ok = await copyText(`${h.text}\n${h.zh || ''}`);
      e.target.textContent = ok ? '✓' : '📋';
      setTimeout(() => { e.target.textContent = '📋'; }, 900);
    });
    list.appendChild(li);
  }
}

$('#clearHistory').addEventListener('click', async () => {
  if (!confirm('清空全部历史？')) return;
  await clearHistory();
  renderHistory();
});

renderWords();
renderHistory();
