// 划词检测 + Shadow DOM 翻译卡片
// 卡片挂在独立 shadow root 里，不受页面 CSS 影响；所有 API 请求由 background 完成
(() => {
  if (window.__wtLoaded) return;
  window.__wtLoaded = true;

  const DEBOUNCE = 250;
  const DEF_SETTINGS = { autoTranslate: true, translateSentence: true, blacklist: [] };

  let settings = { ...DEF_SETTINGS };
  let timer = null;
  let seq = 0;                 // 竞态守卫：只渲染最后一次请求
  let mouse = { x: 100, y: 100 };
  let host = null, root = null, card = null;
  let current = null;          // 当前卡片数据（用于收藏/复制）
  let starSaved = false;       // 当前卡片是否已收藏

  // ---------- 设置 ----------
  chrome.storage.local.get('settings', o => {
    settings = { ...DEF_SETTINGS, ...(o.settings || {}) };
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.settings) {
      settings = { ...DEF_SETTINGS, ...(changes.settings.newValue || {}) };
    }
  });

  const blacklisted = () => (settings.blacklist || []).some(d =>
    location.hostname === d || location.hostname.endsWith('.' + d)
  );

  // 英文判断：至少 3 个字母、无中文、字母占比 > 50%
  function isEnglish(t) {
    if (t.length < 2 || t.length > 2000) return false;
    if (/[\u4e00-\u9fff]/.test(t)) return false;
    const letters = (t.match(/[A-Za-z]/g) || []).length;
    return letters >= 3 && letters / t.replace(/\s/g, '').length > 0.5;
  }

  // 选中文本：优先页面选区，其次 input/textarea（兼容各自 focus 场景）
  function getSelectionText() {
    const s = window.getSelection();
    const pageSel = s ? String(s).trim() : '';
    if (pageSel) return pageSel;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'TEXTAREA' ||
        (ae.tagName === 'INPUT' && /text|search|url|tel|password/.test(ae.type || '')))) {
      const a = ae.selectionStart, b = ae.selectionEnd;
      if (a != null && b != null && a !== b) return ae.value.slice(a, b).trim();
    }
    return '';
  }

  // ---------- 卡片宿主 ----------
  function ensureHost() {
    if (host) return;
    host = document.createElement('div');
    host.id = 'wt-host';
    host.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;';
    root = host.attachShadow({ mode: 'closed' });
    (document.documentElement || document.body).appendChild(host);
  }

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .card {
      position: fixed; left: -9999px; top: -9999px; max-width: 380px; min-width: 210px;
      background: #ffffff; color: #1f2328; border-radius: 10px;
      border: 1px solid rgba(0,0,0,.08);
      box-shadow: 0 6px 24px rgba(0,0,0,.16), 0 2px 6px rgba(0,0,0,.08);
      font: 13px/1.55 system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
      overflow: hidden; user-select: none;
      animation: wt-pop .12s ease-out;
    }
    @keyframes wt-pop { from { opacity: 0; transform: translateY(4px);} to { opacity: 1; transform: none;} }
    @media (prefers-color-scheme: dark) {
      .card { background: #1e2126; color: #e6e6e6; border-color: rgba(255,255,255,.1);
              box-shadow: 0 6px 24px rgba(0,0,0,.5); }
      .origin { color: #9aa0a6 !important; }
      .en-def { color: #9aa0a6 !important; }
      .btn { color: #c9d1d9 !important; }
      .src { color: #8b949e !important; }
    }
    .hd { display: flex; align-items: center; gap: 8px; padding: 9px 12px 4px; }
    .word { font-size: 17px; font-weight: 600; letter-spacing: .2px; word-break: break-all; }
    .hd .spacer { flex: 1; }
    .btn { border: 0; background: transparent; cursor: pointer; font-size: 15px; line-height: 1;
           color: #57606a; padding: 2px 4px; border-radius: 6px; }
    .btn:hover { background: rgba(0,0,0,.07); }
    .btn.star.on { color: #f0b429; }
    .body { padding: 2px 12px 8px; max-height: 300px; overflow-y: auto; }
    .phon { display: flex; flex-wrap: wrap; gap: 10px; margin: 4px 0 6px; }
    .chip { display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
            color: #4f7cff; font-family: ui-monospace, Consolas, monospace; font-size: 12.5px; }
    .chip:hover { text-decoration: underline; }
    .chip .tag { font-family: inherit; font-size: 10px; color: #fff; background: #4f7cff;
                 border-radius: 4px; padding: 0 4px; line-height: 1.5; }
    .zh-line { margin: 2px 0; font-size: 13.5px; }
    .origin { color: #6e7781; font-size: 12px; margin-bottom: 6px;
              display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .trans { font-size: 14.5px; line-height: 1.6; word-break: break-word; }
    .en-def { margin-top: 7px; padding-top: 7px; border-top: 1px dashed rgba(128,128,128,.25);
              color: #6e7781; font-size: 12px; line-height: 1.5; }
    .en-def .pos { font-style: italic; color: #4f7cff; margin-right: 4px; }
    .en-def .d { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .ft { display: flex; align-items: center; gap: 6px; padding: 5px 12px 8px; }
    .src { flex: 1; color: #8b949e; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ft .btn { font-size: 12px; }
    .loading { padding: 14px 16px; color: #6e7781; font-size: 12.5px; }
    .spin { display: inline-block; width: 12px; height: 12px; border: 2px solid rgba(79,124,255,.3);
            border-top-color: #4f7cff; border-radius: 50%; vertical-align: -2px; margin-right: 8px;
            animation: wt-spin .8s linear infinite; }
    @keyframes wt-spin { to { transform: rotate(360deg); } }
    .error { padding: 12px 14px; color: #d93025; font-size: 12.5px; }
    .toast { position: fixed; background: rgba(0,0,0,.78); color: #fff; font-size: 12px;
             padding: 5px 10px; border-radius: 6px; pointer-events: none; }
  `;

  function ensureCard() {
    ensureHost();
    if (!card) {
      const style = document.createElement('style');
      style.textContent = CSS;
      root.appendChild(style);
      card = document.createElement('div');
      card.className = 'card';
      root.appendChild(card);
      // 卡片内交互：事件委托（closed shadow 外部无法伪造）
      card.addEventListener('click', onCardClick);
      card.addEventListener('mousedown', e => e.stopPropagation()); // 防止点卡片内按钮触发外层隐藏
    }
  }

  function place(x, y) {
    if (!card) return;
    const r = card.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    let left = x + 14, top = y + 16;
    if (left + r.width > vw - 8) left = vw - r.width - 8;
    if (top + r.height > vh - 8) top = y - r.height - 14;
    card.style.left = Math.max(8, left) + 'px';
    card.style.top = Math.max(8, top) + 'px';
  }

  function hide() {
    if (card) { card.remove(); card = null; }
    current = null;
    starSaved = false;
    seq++;
  }

  function toast(text) {
    if (!root) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    const r = card.getBoundingClientRect();
    t.style.left = Math.max(8, r.left) + 'px';
    t.style.top = Math.max(8, r.bottom + 8) + 'px';
    root.appendChild(t);
    setTimeout(() => t.remove(), 1300);
  }

  // ---------- 触发 ----------
  // 仅在鼠标松开（mouseup）后触发翻译，拖选过程中不抢跑；input/textarea 选区同样由 mouseup 覆盖
  function tryTrigger() {
    const t = getSelectionText();
    if (!t || !isEnglish(t)) return;
    run(t, Math.max(8, mouse.x), Math.max(8, mouse.y));
  }

  document.addEventListener('mouseup', e => {
    mouse = { x: e.clientX, y: e.clientY };
    // 点在卡片内（含按钮）不处理
    if (card && e.composedPath().includes(host)) return;
    clearTimeout(timer);
    timer = setTimeout(tryTrigger, DEBOUNCE);
  }, true);

  document.addEventListener('mousedown', e => {
    if (card && e.composedPath().includes(host)) return;
    hide();
  }, true);

  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }, true);
  window.addEventListener('scroll', () => hide(), { capture: true, passive: true });
  window.addEventListener('resize', () => hide(), { passive: true });

  async function run(text, x, y) {
    if (!settings.autoTranslate || blacklisted()) return;
    const multi = /\s/.test(text.trim());
    if (multi && !settings.translateSentence) return;

    const my = ++seq;
    ensureCard();
    current = null;
    card.innerHTML = '<div class="loading"><span class="spin"></span>翻译中…</div>';
    place(x, y);

    let res;
    try {
      res = await chrome.runtime.sendMessage({ type: 'translate', text });
    } catch (err) {
      // 扩展更新/重载后旧页面的上下文已失效
      res = /invalidated/i.test(String(err))
        ? { error: '插件刚更新过，请刷新页面 (F5) 后再划词' }
        : { error: '扩展通信失败：' + err };
    }
    if (my !== seq) return; // 已被新请求/关闭取代
    if (!res || res.error) return showError((res && res.error) || '翻译失败', x, y);

    current = res;
    render(res, x, y);
  }

  // ---------- 渲染 ----------
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function showError(msg, x = mouse.x, y = mouse.y) {
    ensureCard();
    card.innerHTML = '';
    card.appendChild(el('div', 'error', '⚠ ' + msg));
    place(x, y);
  }

  function render(res, x = mouse.x, y = mouse.y) {
    card.innerHTML = '';
    const hd = el('div', 'hd');
    const body = el('div', 'body');
    const ft = el('div', 'ft');
    let star = null;

    if (res.mode === 'word') {
      hd.appendChild(el('div', 'word', res.word));

      const phon = el('div', 'phon');
      const ukP = res.phoneticUk || '';
      const usP = res.phoneticUs || '';
      if (ukP) phon.appendChild(voiceChip('英', ukP, res.audio?.uk));
      if (usP && usP !== ukP) phon.appendChild(voiceChip('美', usP, res.audio?.us));
      if (!ukP && !usP && res.phonetic) {
        phon.appendChild(voiceChip('音', res.phonetic, res.audio?.us || res.audio?.uk));
      }
      if (phon.children.length) body.appendChild(phon);

      (res.zhLines || []).slice(0, 6).forEach(line => body.appendChild(el('div', 'zh-line', line)));

      const meanings = (res.enMeanings || []).slice(0, 2);
      if (meanings.length) {
        const box = el('div', 'en-def');
        meanings.forEach(m => {
          const d = m.defs && m.defs[0];
          if (!d) return;
          const p = el('div', 'd');
          p.appendChild(el('span', 'pos', m.pos));
          p.appendChild(document.createTextNode(d.def));
          box.appendChild(p);
        });
        if (box.children.length) body.appendChild(box);
      }
      star = el('button', 'btn star', '☆');
      star.dataset.act = 'star';
      star.title = '加入生词本';
    } else {
      hd.appendChild(el('div', 'word', '译文'));
      const origin = el('div', 'origin', res.text);
      body.appendChild(origin);
      body.appendChild(el('div', 'trans', res.zh));
    }

    const close = el('button', 'btn', '✕');
    close.dataset.act = 'close';
    close.title = '关闭';
    hd.appendChild(el('div', 'spacer'));
    if (star) hd.appendChild(star);
    hd.appendChild(close);

    ft.appendChild(el('div', 'src', res.source ? '来源：' + res.source : ''));
    const copy = el('button', 'btn', '复制译文');
    copy.dataset.act = 'copy';
    ft.appendChild(copy);

    card.appendChild(hd);
    card.appendChild(body);
    card.appendChild(ft);
    place(x, y);
  }

  function voiceChip(tag, phon, url) {
    const c = el('span', 'chip');
    c.appendChild(el('span', 'tag', tag));
    c.appendChild(document.createTextNode(phon));
    c.dataset.act = 'voice';
    c.dataset.url = url || '';
    c.title = '点击发音';
    return c;
  }

  // ---------- 卡片内交互 ----------
  function onCardClick(e) {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'close') hide();
    else if (act === 'voice') {
      const url = t.dataset.url;
      if (url) play(url);
    } else if (act === 'star' && current) {
      toggleStar(t);
    } else if (act === 'copy') {
      copyText(currentText()).then(ok => toast(ok ? '已复制' : '复制失败'));
    }
  }

  function currentText() {
    if (!current) return '';
    return current.mode === 'word'
      ? `${current.word}  ${(current.zhLines || []).join(' ')}`
      : `${current.text}\n${current.zh}`;
  }

  async function toggleStar(btn) {
    if (!current || current.mode !== 'word') return;
    if (!starSaved) {
      try {
        await chrome.runtime.sendMessage({
          type: 'addWord',
          item: {
            word: current.word,
            phonetic: current.phoneticUk || current.phoneticUs || current.phonetic || '',
            zh: (current.zhLines || []).join('；'),
            source: current.source || ''
          }
        });
        starSaved = true;
        btn.textContent = '★';
        btn.classList.add('on');
        toast('已加入生词本');
      } catch { toast('收藏失败'); }
    } else {
      try {
        await chrome.runtime.sendMessage({ type: 'removeWord', word: current.word });
        starSaved = false;
        btn.textContent = '☆';
        btn.classList.remove('on');
        toast('已移出生词本');
      } catch { toast('操作失败'); }
    }
  }

  function play(url) {
    // 页面上下文优先（最省事）；被页面 CSP 拦时走 background 的 offscreen 播放
    try {
      const a = new Audio(url);
      const p = a.play();
      if (p && p.catch) p.catch(() => {
        chrome.runtime.sendMessage({ type: 'playAudio', url }).catch(() => {});
      });
    } catch {
      chrome.runtime.sendMessage({ type: 'playAudio', url }).catch(() => {});
    }
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 兜底：隐藏 textarea + execCommand
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch { return false; }
    }
  }
})();
