# LexCard 词卡划译

<p align="center">
  <img src="icons/icon128.png" width="96" alt="LexCard">
</p>

> 轻量的浏览器划词词典：选中英文，立即弹出中文卡片 —— 英美音标、真人发音、生词本。
> **国内直连、免 API Key、免登录、MV3 原生、完全开源。**

<p align="center">
  <img src="screenshots/demo.gif" width="640" alt="LexCard 演示：划词出卡 · 发音 · 一键收藏生词">
</p>

[English](README_EN.md) · 简体中文

## ✨ 特性

- **划词即译** —— 选中单词或整句，卡片自动出现在选区附近；单词显示中文释义 + 英/美音标 + 英文释义例句
- **真人发音** —— 点击音标标签播放英音/美音（有道 dictvoice），页面 CSP 再严也能播（offscreen 兜底）
- **生词本** —— 一键收藏单词，工具栏面板可发音、复制、删除，支持导出 txt（TSV）
- **翻译历史** —— 自动保留最近 50 条，随手回看
- **多源自动回退** —— 单词走有道 + Free Dictionary 词典管线；整句走 MyMemory（可选开启 Google），一个源挂了自动换下一个，国内网络开箱即用
- **请求缓存 + 熔断** —— LRU 缓存重复划词不重复请求；不可达的源自动熔断跳过 10 分钟
- **隐私友好** —— 无自有服务器、无埋点、无账号；生词本/历史全部存浏览器本地；支持域名黑名单
- **深色模式** —— 卡片、面板、设置页自动跟随系统
- **零依赖** —— 原生 JS，全部代码 < 100KB

## 📦 安装

**开发者模式加载（当前推荐方式）：**

1. 下载本仓库或 [最新 zip](../../releases)（`dist/lexcard-x.x.x.zip` 解压）
2. 打开 `chrome://extensions`（Chrome）或 `edge://extensions`（Edge）
3. 开启右上角 **开发者模式**
4. 点 **加载已解压的扩展程序**，选择本目录

**商店直装：**

- Edge 商店（一键安装）：https://microsoftedge.microsoft.com/addons/detail/lexcard-%E8%AF%8D%E5%8D%A1%E5%88%92%E8%AF%91/ioglaimekggakjnikfbdmnbimbfjjaep
- Chrome Web Store：审核中

## 🚀 使用

| 功能 | 操作 |
|---|---|
| 翻译单词/整句 | 网页上选中英文，卡片自动弹出 |
| 听发音 | 点卡片里 `英` / `美` 音标小标签 |
| 收藏生词 | 点卡片右上角 ☆，再点 ★ 取消 |
| 复制译文 | 点卡片底部「复制译文」 |
| 生词本 / 历史 | 点工具栏图标 |
| 导出生词本 | 生词本面板 → 导出 txt |
| 设置 | 工具栏图标 → ⚙ |

关闭卡片：点空白处、`Esc` 或滚动页面。iframe 里的内容同样支持划词。

<p align="center">
  <img src="screenshots/03-wordbook.png" width="320" alt="生词本面板">
</p>

## 🌐 翻译源（全部免费，无需注册）

| 源 | 用途 | 说明 |
|---|---|---|
| 有道词典 suggest / jsonapi | 中文释义、英美音标 | 国内直连稳定 |
| 有道 dictvoice | 英/美真人发音 mp3 | 国内直连稳定 |
| [Free Dictionary API](https://dictionaryapi.dev) | 音标、英文释义/例句 | Cloudflare 托管 |
| [MyMemory](https://mymemory.translated.net) | 整句翻译（默认主力） | 匿名每日约 5000 字符 |
| Google 非官方接口 | 整句翻译（可选） | **默认关闭**（非官方接口，ToS 合规考虑），设置页可开启；连续失败 2 次自动熔断 10 分钟 |

单词优先词典管线，词典源全部失败时自动用整句管线兜底；整句默认 MyMemory。

## 🔒 隐私

详见 [PRIVACY.md](PRIVACY.md)：划词内容仅发送给上述翻译服务；生词本、历史、设置只存在浏览器本地。

## 🗂 代码结构

```
├── manifest.json          # Chrome/Edge MV3
├── background.js          # service worker：翻译管线、LRU 缓存、熔断器、offscreen 播放
├── lib/
│   ├── providers.js       # 5 个免费源封装（超时/长句分块/解析）
│   └── store.js           # chrome.storage.local：设置/生词本/历史
├── content/content.js     # selectionchange 触发 + Shadow DOM 卡片（含 iframe 支持）
├── popup/                 # 生词本 / 历史面板
├── options/               # 设置页
├── offscreen/             # 音频播放（绕过页面 CSP）
├── screenshots/           # 商店截图
└── dist/                  # 发布 zip
```

## 🛠 开发

本项目零依赖、无构建步骤，改完代码直接在扩展管理页刷新即可。

- 调试 service worker：`chrome://extensions` → LexCard → 「服务 worker」打开 DevTools
- 调试内容脚本：页面 F12 控制台（注意内容脚本在 isolated world）
- 打包发布 zip：见 [PUBLISH.md](PUBLISH.md)

## 🗺 路线图

- [ ] 生词本导出 Anki / CSV
- [ ] Firefox 移植
- [ ] 可选自定义翻译接口（DeepL Free / 自建 LibreTranslate / OpenAI 兼容）
- [ ] 划词按住修饰键才触发（防打扰模式）

欢迎 Issue / PR！

## 📄 许可证

[MIT](LICENSE) · 免责声明：本项目与有道、LangChain 等提及的服务/公司无 affiliations。
