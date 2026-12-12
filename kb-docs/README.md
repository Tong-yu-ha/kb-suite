# kb-docs — 代码库全量文档化（方向 C）

按文件产出文档 + 配套测试，源码内嵌进 catalog，每条三遍对照源码核查。

## 跑法

```powershell
cd kb-docs
python gen_catalog.py "<REPO_PATH>"          # 扫出 catalog.jsonl（含源码，>512KB 跳过）
$env:DRY_RUN="1"; python ..\runner.py --limit 3; python validate.py --stub
$env:BASE_URL="..."; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="16"; python ..\runner.py
python validate.py
# 跑测试：把 entries 里的 test.code 落盘后 python -m pytest tests/ -q
```

## 消耗估算
输入 = 源码(≤128k) + 文档稿 ≈ 每文件 15k × 5 遍；2000 文件仓库 ≈ **1.5 亿 prompt token**，输出 ≈ 600 万 token。
## 验收线
文件覆盖 100%（catalog 数 = 仓库数）；validate 100% 通过；pytest 通过率 ≥90%。

## 产物阅读

已生成的条目：[content/index.html](content/index.html)（双击式阅读页）
