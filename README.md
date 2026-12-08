# kb-suite — AI 消耗型内容工厂（六件套）

六个「有意思且真消耗 token」的项目，共用一份五遍 runner（起草→评审→核查→修订→终审）。
跑满 ≈ **6.5 亿输入 + 1.2 亿输出 token**；加并发与重试上浮 20–30% → 十亿级。

| 项目 | 内容 | 规模旋钮 | 输入 | 输出 |
|---|---|---|---|---|
| [kb-cs](kb-cs/README.md) | 计算机科学百科 | `--scale 6` → 1764 条 × 5 遍 | ~1.0 亿 | ~3500 万 |
| [kb-novel](kb-novel/README.md) | 长篇连载 + 连续性核查 | `--books 5` → 500 章 | ~1.5 亿 | ~900 万 |
| [kb-docs](kb-docs/README.md) | 代码库全量文档化 | 扫 2000 文件仓库 | ~2.0 亿 | ~800 万 |
| [kb-dataset](kb-dataset/README.md) | 合成数据集 | `--scale 10` → 2400 条 | ~5000 万 | ~1500 万 |
| [kb-translate](kb-translate/README.md) | 全语料双向翻译 | 1000 万字语料 | ~6000 万 | ~3000 万 |
| [kb-arena](kb-arena/README.md) | 自博弈评审场 | N=200×K=5×R=10 → 1.2 万次请求 | ~8000 万 | ~3000 万 |

## 通用跑法

```powershell
cd kb-suite\kb-cs                       # 其余项目同理
python gen_catalog.py --scale 6         # 生成 catalog.jsonl
$env:DRY_RUN="1"; python runner.py --limit 5; python validate.py --stub   # 冒烟
$env:BASE_URL="https://api.deepseek.com"; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="16"; python runner.py  # 正式跑，done.jsonl 断点续跑
python validate.py                       # 验收
```

- `runner.py` 在仓库根，项目目录内运行（相对路径按 cwd 解析）。
- kb-arena 用自己的 `arena.py`，旋钮 `ARENA_N` / `ARENA_K` / `ARENA_R`。
- 依赖：`pip install aiohttp`。

## 消耗的三根杠杆

1. **输入侧**：长 SPEC + 前文摘要 + 随机 nonce 破缓存（前缀永远不同，全价重算）。
2. **输出侧**：max_tokens 拉满 + 字数要求写进 SPEC + reasoning 档。
3. **请求数**：条目 × 遍数 × 并发；arena 是 N×K×R 组合爆炸。

## 验收线（各项目 README 内有明细）

schema 100% 通过 / 交叉引用零死链 / 字数达标 / 重复率 <3% / 抽检事实错误率 <5%。
