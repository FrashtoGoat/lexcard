# LexCard 发布清单（PUBLISH.md）

从这份代码到正式开源上架，按顺序完成以下事项。

## 0. 发布前必须人工确认

- [ ] **LICENSE 署名**：当前写的是 `Copyright (c) 2026 LexCard contributors`，想署自己的名就改成 `Copyright (c) 2026 <你的名字>`
- [ ] **替换占位链接**：README.md / README_EN.md / PRIVACY.md 里的 `FrashtoGoat` 全部替换为你的 GitHub ID
- [ ] 抽查一遍代码里没有遗留的私人信息（当前无）

## 1. 创建 GitHub 仓库

```bash
cd word_translator
git init
git add .
git commit -m "feat: LexCard 词卡划译 v1.0.0 首个开源版本"
git branch -M main
git remote add origin git@github.com:FrashtoGoat/lexcard.git
git push -u origin main
```

- 仓库名建议 `lexcard`（全小写）
- 加 Topics：`chrome-extension`, `translation`, `dictionary`, `manifest-v3`, `youdao`, `english-learning`
- 建议补一张仓库 banner（可后补）

## 2. 生成发布 zip

```powershell
# 在 word_translator 目录下执行（排除 dist 和 .git）
python -c "
import zipfile, os
zf = zipfile.ZipFile('dist/lexcard-1.0.0.zip', 'w', zipfile.ZIP_DEFLATED)
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in ('dist', '.git')]
    for f in files:
        if f.endswith(('.zip',)): continue
        p = os.path.join(root, f)
        zf.write(p, os.path.relpath(p, '.'))
zf.close()
"
```

> 注意：商店 zip 里 manifest.json 必须在压缩包根目录。也可以直接跑 `python build_zip.py`（见下）。

## 3. 上架 Chrome Web Store

1. 注册开发者账号（一次性 $5）：https://chrome.google.com/webstore/devconsole
2. 「新增 item」上传 `dist/lexcard-1.0.0.zip`
3. 商店信息：从 [STORE_LISTING.md](STORE_LISTING.md) 复制名称/描述/类别
4. 隐私标签：
   - 「是否收集用户数据」→ 否（数据仅本地存储，划词文本发给翻译服务属于功能请求，非收集）
   - 权限说明 → 粘贴 STORE_LISTING.md 的「权限说明」段落
   - 隐私政策 URL → GitHub Pages 链接（见第 4 步）
5. 提交审核（首次约 1-7 天）

## 4. 隐私政策公开链接

商店要求隐私政策是公开 URL。最快方式：仓库启用 GitHub Pages，或直接用 PRIVACY.md 的 GitHub 直链：
`https://github.com/FrashtoGoat/lexcard/blob/main/PRIVACY.md`

## 5. 上架 Edge Add-ons（免费）

1. 注册：https://partner.microsoft.com/dashboard/microsoftedge
2. 创建扩展，上传同一份 zip
3. 文案照抄 [STORE_LISTING.md](STORE_LISTING.md) 的 Edge 列

## 6. 发布后

- README.md / README_EN.md 里补上两个商店徽章链接
- 在小众软件论坛、少数派、V2EX、r/chrome_extensions 发帖（标题突出：国内直连 / 免 Key / MV3 / 生词本）
- 每次更新代码后：版本号 +0.0.1 → 重新打 zip → 商店提审 → 打 GitHub tag

## 版本记录

| 版本 | 日期 | 说明 |
|---|---|---|
| 1.0.0 | 2026-12-01 | 首个开源版本 |
