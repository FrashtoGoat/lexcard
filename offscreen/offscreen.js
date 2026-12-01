// offscreen 音频播放器：扩展上下文不受页面 CSP 限制
let audio = null;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type !== '_audio') return;
  if (msg.action === 'play' && msg.url) {
    try { audio && audio.pause(); } catch {}
    audio = new Audio(msg.url);
    audio.play().catch(() => {});
  } else if (msg.action === 'stop') {
    try { audio && audio.pause(); } catch {}
  }
});
