# LexCard 推广弹药库

> 所有帖子发布前记得把 `【商店链接】` 占位替换。发布账号建议直接用 FrashtoGoat，诚实披露"我是作者"。

## 发布节奏（建议）

| 时间 | 动作 | 说明 |
|---|---|---|
| ✅ 已完成 | Edge Add-ons 过审 | 商店链接已就绪 |
| ✅ 已完成 | HelloGitHub 投稿 | 审核中 |
| 今天 | V2EX 自荐帖 | 文案已就绪，商店链接已填 |
| 今天/明天 | 小众软件 / Reddit 帖 | |
| CWS 注册后 | Chrome Web Store 过审 | 把商店链接补进 README 和已发帖子 |
| 第二周 | 掘金技术教程文 | 吃长尾搜索 |
| 持续 | 监控求助帖回帖 | 见文末模板 |

---

## 一、V2EX 自荐帖（节点：分享创造）

**标题：** LexCard: 轻量的划词翻译插件（MV3 / 多源回退 / 生词本），开源了

**正文：**

沙拉查词停更那段时间我一直在找替代，试了一圈要么太重（装完 10 多 MB），要么整句翻译在国内根本连不上，要么就是纯翻译没有查词典学英语的功能。后来干脆自己写了一个，最近整理成开源项目发出来了：**LexCard 词卡划译**

**它是什么：**
- 网页上选中英文，鼠标松开即弹出卡片：中文释义 + 英式/美式音标 + 一键听真人发音
- 单词走词典管线（有道 + Free Dictionary API），整句/短语走 MyMemory，多源自动回退，国内网络开箱即用，全程免 API Key
- 生词本：划词时一键收藏，工具栏面板可发音/复制/导出 txt，背单词党应该用得上
- 翻译历史最近 50 条、域名黑名单、iframe 内划词、深色模式

**它不是什么：**
- 不做整页双语沉浸（那是沉浸式翻译的领域）
- 没有账号体系、没有云同步，数据全在浏览器本地

**技术向：** 原生 JS 零依赖总共不到 100KB；MV3 里播放跨域音频会被页面 CSP 卡住，用了 offscreen document 兜底；不可达的翻译源有熔断器，连续失败自动跳过 10 分钟。

安装 & 源码（MIT）：https://github.com/FrashtoGoat/lexcard
Edge 商店直装：https://microsoftedge.microsoft.com/addons/detail/lexcard-%E8%AF%8D%E5%8D%A1%E5%88%92%E8%AF%91/ioglaimekggakjnikfbdmnbimbfjjaep
Chrome 商店：审核中，过审后补充链接

求 star、求 issue、求毒打。已知 MyMemory 免费额度每天约 5000 字符，重度整句用户请注意。

---

## 二、小众软件论坛（meta.appinn.net）

**标题：** LexCard：不到 100KB 的开源划词翻译，有道音标 + 发音 + 生词本，免 Key 国内直连

**正文：**

给各位整理一波：之前沙拉查词 MV2 失效那阵（[论坛里讨论过](https://meta.appinn.net/t/topic/84681)），我试遍了替代品，最后自己写了个轻量的，今天来分享给各位老哥。

三个主打点：
1. **轻**——零依赖原生 JS，全部代码不到 100KB
2. **查词向**——单词给有道中文释义 + 英美音标 + 点一下听真人发音，还能一键收藏进生词本、导出 txt（背单词适用）
3. **国内直连**——翻译源是有道/FreeDictionary/MyMemory，多源自动回退，不用配任何 Key，不用代理

数据全部存浏览器本地，没有服务器没有统计。MIT 开源，代码很短（28 个文件），欢迎 review。

GitHub：https://github.com/FrashtoGoat/lexcard
安装：Edge 商店直装 https://microsoftedge.microsoft.com/addons/detail/lexcard-%E8%AF%8D%E5%8D%A1%E5%88%92%E8%AF%91/ioglaimekggakjnikfbdmnbimbfjjaep （Chrome 商店审核中）

---

## 三、Reddit r/chrome_extensions（英文帖）

**标题：** I built an open-source select-to-translate extension — 100KB, MV3, no API keys, works out of the box in China

**正文：**

After Saladict (the popular MV2 dictionary extension) stopped working with Manifest V3, I couldn't find a lightweight replacement that also worked without a VPN, so I wrote one: **LexCard**.

- Select any English text → instant popup card with Chinese definitions, UK/US phonetics, and one-click native pronunciation (Youdao dictvoice)
- Words use a dictionary pipeline (Youdao + Free Dictionary API); sentences fall back through MyMemory → Google with circuit-breaking, all free, zero API keys
- Wordbook: star a word while reading, export to txt later
- Vanilla JS, zero dependencies, under 100KB, MIT, data 100% local

Repo: https://github.com/FrashtoGoat/lexcard
Install: load unpacked, or Edge Add-ons: 【store link】

Feedback and issues very welcome — especially on tricky sites where the popup misbehaves.

---

## 四、HelloGitHub 投稿（hellogithub.com 提交项目）

- **项目名：** LexCard 词卡划译
- **地址：** https://github.com/FrashtoGoat/lexcard
- **简介：** 轻量的浏览器划词翻译扩展（Chrome/Edge MV3 原生）。选中英文即弹出中文卡片：有道中文释义、英美音标、真人发音，支持生词本与翻译历史。有道 + Free Dictionary + MyMemory 多源自动回退与熔断，免 API Key 国内直连。零依赖原生 JS，全部代码不到 100KB；MV3 中用 offscreen document 播放跨域音频、LRU 缓存 + 熔断器避免无效请求。README 含动图演示，克隆后开发者模式加载即可使用。
- **推荐理由（有趣/入门级）：** 代码量小、结构清晰（providers 管线 / offscreen 音频 / Shadow DOM 卡片），适合想入门浏览器扩展开发的读者阅读；功能即装即用。

---

## 五、旧求助帖回帖模板（V2EX t/1146760 等）

> 同样是沙拉查词阵亡用户，后来自己写了个开源的：**LexCard**（https://github.com/FrashtoGoat/lexcard ）。
> 我是作者，说下差异：走词典管线（有道释义+英美音标+发音），整句走 MyMemory 回退，国内不用代理；带生词本可以导出 txt；MIT 开源不到 100KB。
> 如果你要的是整页双语对照，那它不合适（用沉浸式翻译）；如果是要查词+背单词，可以试试，欢迎提 issue。

（在 V2EX t/1146760、t/1204636、小众软件 84681 帖下回复时用；务必保留"我是作者"披露，语气克制，一次即可，不要反复顶帖）

---

## 六、掘金教程文大纲（第二周）

**标题：《Chrome MV3 划词翻译插件实战：offscreen 播音频、多源熔断与 100KB 的克制》**

1. MV3 变了什么：service worker 生命周期 → 翻译管线怎么驻留（LRU 缓存 + 请求去重）
2. 划词触发为什么只用 mouseup（selectionchange 的过度灵敏坑）
3. 页面 CSP 卡死 Audio：offscreen document 兜底方案（chrome.offscreen 实战）
4. 多源回退设计：词典管线 vs 整句管线、熔断器（连败 2 次跳 10 分钟）、MyMemory 500 字节分块
5. Shadow DOM (closed) 卡片为什么能免疫页面样式与脚本
6. 100KB 的取舍：不用框架、不用构建链
7. GitHub：https://github.com/FrashtoGoat/lexcard

---

## 检查清单（发帖前）

- [x] 商店链接已填（Edge Add-ons，2026-12-02 过审）
- [ ] 帖子里的 GitHub 链接可点开（README GIF 能播）
- [ ] 保留"我是作者"披露
- [ ] 同一社区只发一次，被删勿重发
