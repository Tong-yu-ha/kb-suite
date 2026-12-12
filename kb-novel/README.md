# kb-novel — 长篇连载（方向 B）

`--books 5` → 500 章 × 800–1200 字 + 每章连续性核查（OOC / 伏笔登记 / 时间线），天然吃长上下文（前文摘要滚雪球）。

## 跑法

```powershell
cd kb-novel
python gen_catalog.py --books 5
$env:DRY_RUN="1"; python ..\runner.py --limit 3; python validate.py --stub
$env:BASE_URL="..."; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="4"; python ..\runner.py    # 低并发保连续性，或按卷分批
python validate.py
```

## 消耗估算
500 章 × 5 遍，前文摘要最高 3000 字滚到后期 → 输入约 **1.5 亿 token**，输出约 **45 万字 ≈ 700 万 token**。
## 验收线
章数达标（books×100）；每章 800–1200 字；伏笔登记 100% 覆盖；validate 100% 通过。
## 注意
连续性依赖 SUMMARY，建议 `CONCURRENCY=4` 以下，或 `--limit 100` 按卷分批跑。

## 产物阅读

已生成的条目：[content/index.html](content/index.html)（双击式阅读页）
