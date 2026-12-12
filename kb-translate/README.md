# kb-translate — 全语料双向翻译（方向 E，最重的消耗器）

输入 = 语料全文 ×3 遍（翻译/回译/修订），输出 = 译文×2 + 回译报告。
**语料多大，消耗就多大**：1000 万字语料 ≈ 输入 6000 万 token + 输出 3000 万 token。

## 跑法

```powershell
cd kb-translate
python gen_catalog.py "<CORPUS_DIR>"        # 扫 txt/md/rst，>180k 字符按段切
$env:DRY_RUN="1"; python ..\runner.py --limit 2; python validate.py --stub
$env:BASE_URL="..."; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="32"; python ..\runner.py
python validate.py
```

双向：把 catalog 复制一份加 `direction` 字段（zh2en / en2zh），runner 通用。
## 验收线
chunk 覆盖 100%；译文 ≥ 原文 90%；glossary ≥10；回译说明 ≥200 字。

## 产物阅读

已生成的条目：[content/index.html](content/index.html)（双击式阅读页）
