# kb-dataset — 合成数据集（方向 D）

8 任务类型 × 10 领域 × 3 难度，`--scale 10` → 2400 条，每条五遍质检，带 dedup 查重。

## 跑法

```powershell
cd kb-dataset
python gen_catalog.py --scale 10
$env:DRY_RUN="1"; python ..\runner.py --limit 5; python validate.py --stub
$env:BASE_URL="..."; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="24"; python ..\runner.py
python validate.py    # 末尾报重复率，验收线 <3%
```

## 消耗估算
2400 条 × 5 遍 × (SPEC 1k + 稿 2k + nonce) ≈ 输入 **4000 万 + 输出 1200 万 token**。
## 验收线
条数达标；validate 100% 通过；重复率 <3%；抽检准确率（人工 50 条）。

## 产物阅读

已生成的条目：[content/index.html](content/index.html)（双击式阅读页）
