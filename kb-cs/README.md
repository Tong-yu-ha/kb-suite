# kb-cs — 计算机科学百科

294 主题 × `--scale 6` = 1764 条，每条五遍生成（起草→评审→核查→修订→终审），产物 `entries/<id>.json`。

## 跑法（仓库根目录 `runner.py`，在本目录内运行）

```powershell
cd kb-cs
python gen_catalog.py --scale 6          # 1764 条
$env:DRY_RUN="1"; python ..\runner.py --limit 5; python validate.py --stub
$env:BASE_URL="https://api.deepseek.com"; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="16"; python ..\runner.py
python validate.py
```

## 消耗估算（1764 条 × 5 遍）

- 输入：SPEC≈1k + 前文摘要≤3k + 修订稿≈3k ≈ 7k/遍 → 1764×5×7k ≈ **6200 万 prompt token**
- 输出：5 遍合计 ≈ 6k/条 → 1764×6k ≈ **1060 万 completion token**（reasoning 档另计）

## 验收线

| 项 | 线 |
|---|---|
| 条目数 | 1764（catalog 全量） |
| schema | validate.py 100% 通过 |
| 死链 | cross_refs 全部存在于 catalog |
| 字数 | 每条 ≥2000 |
| 抽检 | 50 条人工/二次核查，事实错误率 <5% |

## 提速旋钮

`CONCURRENCY`（受 RPM/TPM 限制）、`MAX_TOKENS`、把 SPEC 里字数要求调高、前文摘要窗口加大（runner 里 `[-3000:]`）。

## 产物阅读

已生成的条目：[content/index.html](content/index.html)（双击式阅读页）
