# LexCard 商店上架文案（Chrome Web Store + Edge Add-ons）

> 提交时直接从本文档复制。`<占位符>` 处发布前替换为实际值。

## 基本信息

| 字段 | Chrome Web Store | Edge Add-ons |
|---|---|---|
| 名称 | LexCard 词卡划译 | LexCard 词卡划译 |
| 语言 | 简体中文（+英语描述见下） | 简体中文 |
| 类别 | 工具 | 辅助工具 |
| 版本 | 1.0.0 | 1.0.0 |
| 上传包 | dist/lexcard-1.0.0.zip | 同一份 zip |
| 图标 | icons/icon128.png | 300×300（由 icon128 缩放即可） |

## 简短描述

**Chrome Web Store（≤132 字符）：**

> 划词即出中文卡片：英美音标、真人发音、生词本。有道/FreeDictionary/MyMemory 多源回退，免 Key 免登录，国内直连。

**Edge Add-ons（短描述）：**

> 轻量开源划词词典：选中英文立即显示中文释义、英美音标与真人发音，支持生词本与翻译历史。免费无 Key，国内直连可用。

## 详细描述

LexCard 词卡划译 —— 一款轻量的浏览器划词词典，为英文阅读者打造。

✨ 核心功能
• 划词即译：选中英文单词或整句，翻译卡片自动出现在选区附近
• 单词模式：中文释义 + 英式/美式音标 + 英文释义与例句
• 真人发音：点击音标标签即可播放英音/美音
• 生词本：一键收藏，支持发音、复制、删除与导出 txt
• 翻译历史：自动记录最近 50 条
• 整句翻译：MyMemory 免费 API，可选开启 Google 接口

🌐 免费翻译源，无需注册任何 API Key
有道词典 + Free Dictionary API + MyMemory 多源自动回退，任一服务失效自动切换，开箱即用。

🔒 隐私优先
无自有服务器、无统计埋点、无账号系统；生词本与设置仅保存在你的浏览器本地，详见隐私声明页面。

🌙 深色模式自动适配 · ⚡ 零依赖原生 JS，体积小于 100KB · 🧩 支持 iframe 内划词、域名黑名单

## 权限说明（审核申诉/Single Purpose）

**单一用途（Single purpose）：** 在用户选中文本时提供英译中翻译及学习辅助（音标/发音/生词本）。

- `storage`：本地存储生词本、翻译历史与用户设置
- `offscreen`：通过 offscreen 文档播放词典发音音频（页面 CSP 可能阻止内容脚本直接播放跨域音频）
- 内容脚本 `<all_urls>`：扩展的核心功能要求在任意网页检测文本选区并就近显示翻译卡片；提供域名黑名单供用户排除站点
- `host_permissions`（dict.youdao.com / api.dictionaryapi.dev / api.mymemory.translated.net / translate.googleapis.com）：仅用于向这四个翻译服务发起查询请求，与扩展声明功能直接对应

## 商店素材规格

| 素材 | Chrome Web Store | Edge Add-ons |
|---|---|---|
| 截图 | 1280×800 或 640×400 PNG，至少 1 张（建议 3-5 张） | 1-10 张 |
| 已备 | screenshots/01-word-card.png（1280×800） | 同左 |
| 已备 | screenshots/02-sentence.png（1280×800） | 同左 |
| 已备 | screenshots/03-wordbook.png（360×560） | 需至少一张 1280×800，可用 01/02 |
| 已备 | screenshots/04-settings.png（1280×800） | 同左 |
| 隐私政策 URL | `https://<your-github-id>.github.io/lexcard/PRIVACY` 或仓库 PRIVACY.md 直链 | 同左 |
| 开发者注册费 | 一次性 $5 | 免费 |

## 上架小贴士

- Chrome 商店新账号首次审核通常 1-7 天；权限申诉写得越具体越容易过（把上面"权限说明"原文粘贴进审核备注）
- 「地区可用性」默认全球即可
- 首次上架后再发布更新，审核一般更快
