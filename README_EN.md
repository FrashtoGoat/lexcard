# LexCard

<p align="center">
  <img src="icons/icon128.png" width="96" alt="LexCard">
</p>

> A lightweight browser dictionary extension: select English text and an instant Chinese card pops up — UK/US phonetics, real-voice pronunciation, and a wordbook.
> **No API keys, no sign-in, native Manifest V3, fully open source. Works out of the box in mainland China.**

<p align="center">
  <img src="screenshots/demo.gif" width="640" alt="LexCard demo: select to translate, pronounce, save words">
</p>

简体中文 · [English](README_EN.md)

## ✨ Features

- **Select to translate** — select a word or sentence, the card appears right next to the selection; words get Chinese definitions + UK/US phonetics + English definitions with examples
- **Real-voice pronunciation** — click the phonetic tag to hear UK/US audio (Youdao dictvoice); played via an offscreen document so strict page CSP can't block it
- **Wordbook** — save words with one click; manage (play / copy / delete) from the toolbar panel and export as txt (TSV)
- **Translation history** — last 50 lookups kept automatically
- **Multi-source failover** — words use the Youdao + Free Dictionary pipeline; sentences use MyMemory (Google optional), with automatic failover if a source goes down
- **Cache + circuit breaker** — LRU cache avoids duplicate requests; unreachable sources are skipped for 10 minutes
- **Privacy-friendly** — no own server, no analytics, no account; everything stored locally; per-domain blacklist supported
- **Dark mode** — card, panel and options page follow the system theme
- **Zero dependencies** — vanilla JS, under 100 KB in total

## 📦 Install

**Developer mode (recommended for now):**

1. Download this repo or the [latest zip](../../releases) (`dist/lexcard-x.x.x.zip`, unzip it)
2. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge)
3. Enable **Developer mode**
4. Click **Load unpacked** and pick the folder

**Install from store:**

- Edge Add-ons (one-click): https://microsoftedge.microsoft.com/addons/detail/lexcard-%E8%AF%8D%E5%8D%A1%E5%88%92%E8%AF%91/ioglaimekggakjnikfbdmnbimbfjjaep
- Chrome Web Store: under review

## 🚀 Usage

| Action | How |
|---|---|
| Translate a word/sentence | Select English text on any page |
| Hear pronunciation | Click the `英`/`美` phonetic tags on the card |
| Save a word | Click ☆ on the card (★ to remove) |
| Copy translation | Click "复制译文" at the card bottom |
| Wordbook / history | Click the toolbar icon |
| Export wordbook | Wordbook panel → 导出 txt |
| Settings | Toolbar icon → ⚙ |

Dismiss the card: click elsewhere, press `Esc`, or scroll. Text inside iframes works too.

<p align="center">
  <img src="screenshots/03-wordbook.png" width="320" alt="Wordbook panel">
</p>

## 🌐 Free sources (no registration)

| Source | Used for | Notes |
|---|---|---|
| Youdao suggest / jsonapi | Chinese definitions, UK/US phonetics | Direct access, stable in China |
| Youdao dictvoice | UK/US pronunciation mp3 | Direct access, stable in China |
| [Free Dictionary API](https://dictionaryapi.dev) | Phonetics, English definitions/examples | Hosted on Cloudflare |
| [MyMemory](https://mymemory.translated.net) | Sentence translation (default primary) | ~5,000 chars/day anonymously |
| Google unofficial endpoint | Sentence translation (optional) | **Off by default** (unofficial endpoint); enables circuit-breaking after 2 failures |

Words prefer the dictionary pipeline and fall back to sentence translation if both dictionaries fail; sentences default to MyMemory.

## 🔒 Privacy

See [PRIVACY.md](PRIVACY.md): selected text is only sent to the translation services above; wordbook, history and settings never leave your browser.

## 🗂 Structure

```
├── manifest.json          # Chrome/Edge MV3
├── background.js          # service worker: pipelines, LRU cache, circuit breaker, offscreen audio
├── lib/
│   ├── providers.js       # free-source adapters (timeouts, chunking, parsing)
│   └── store.js           # chrome.storage.local: settings / wordbook / history
├── content/content.js     # selectionchange trigger + Shadow DOM card (iframe-aware)
├── popup/                 # wordbook / history panel
├── options/               # settings page
├── offscreen/             # audio playback (bypasses page CSP)
├── screenshots/           # store screenshots
└── dist/                  # release zip
```

## 🛠 Development

Zero dependencies, no build step — edit, hit reload on the extensions page, done.

- Debug the service worker: `chrome://extensions` → LexCard → "service worker" link opens DevTools
- Debug the content script: page DevTools console (it runs in an isolated world)
- Packaging a release zip: see [PUBLISH.md](PUBLISH.md)

## 🗺 Roadmap

- [ ] Wordbook export to Anki / CSV
- [ ] Firefox port
- [ ] Optional custom endpoints (DeepL Free / self-hosted LibreTranslate / OpenAI-compatible)
- [ ] Modifier-key trigger mode

Issues and PRs welcome!

## 📄 License

[MIT](LICENSE) · Disclaimer: not affiliated with Youdao, LangChain or any other mentioned service/company.
