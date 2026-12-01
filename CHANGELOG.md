# 更新日志 Changelog

所有显著变更记录在本文件。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2026-12-01

首个开源版本。

### 新增 Added

- 划词即译：选中英文单词/整句，鼠标松开后自动弹出翻译卡片（拖选过程中不抢跑）
- 单词卡片：中文释义（有道）+ 英式/美式音标 + 英文释义与例句（Free Dictionary API）
- 整句卡片：原文对照 + 中文翻译，标注翻译来源
- 真人发音：英音/美音一键播放（有道 dictvoice），offscreen 文档兜底，不受页面 CSP 限制
- 生词本：一键收藏/取消，面板管理（发音/复制/删除），支持导出 txt（TSV）
- 翻译历史：自动保留最近 50 条
- 多源自动回退：有道 + Free Dictionary 词典管线；整句 MyMemory（Google 接口默认关闭，可在设置开启，连续失败自动熔断 10 分钟）
- 连字符复合词（如 human-in-the-loop）词典无精确匹配时自动转短语管线，避免拆词误译
- 请求 LRU 缓存（120 条），重复划词零请求
- 设置页：触发开关 / 整句开关 / 各翻译源开关 / 域名黑名单
- iframe 内划词支持；深色模式自动适配；支持 input/textarea 内选区
- 域名黑名单命中或插件更新后给出明确提示

[1.0.0]: https://github.com/FrashtoGoat/lexcard/releases/tag/v1.0.0
