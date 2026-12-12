# kb-suite — AI 消耗型内容工厂（六件套）

六个「有意思且真消耗 token」的项目，每个目录自带 `runner.py`（五遍流水线：起草→评审→核查→修订→终审）。
跑满 ≈ **6.5 亿输入 + 1.2 亿输出 token**；加并发与重试上浮 20–30% → 十亿级。

| 项目 | 内容 | 规模旋钮 | 输入 | 输出 |
|---|---|---|---|---|
| [kb-cs 百科](kb-cs/content/index.html) | 计算机科学百科 | `--scale 6` → 1764 条 × 5 遍 | ~1.0 亿 | ~3500 万 |
| [kb-novel 小说](kb-novel/content/index.html) | 长篇连载 + 连续性核查 | `--books 5` → 500 章 | ~1.5 亿 | ~900 万 |
| [kb-docs 文档](kb-docs/content/index.html) | 代码库全量文档化 | 扫仓库（>512KB 跳过） | ~2.0 亿 | ~800 万 |
| [kb-dataset 数据集](kb-dataset/content/index.html) | 合成数据集 | `--scale 10` → 2400 条 | ~5000 万 | ~1500 万 |
| [kb-translate 译文](kb-translate/content/index.html) | 全语料双向翻译 | 语料目录（>180k 字符按段切） | ~6000 万 | ~3000 万 |
| [kb-arena 评审场](kb-arena/README.md) | 自博弈评审场 | N=200×K=5×R=10 → 1.2 万次请求 | ~8000 万 | ~3000 万 |

## 通用跑法（每个项目目录内直接运行，runner.py 已在目录里）

```powershell
cd kb-suite\kb-cs
python gen_catalog.py --scale 6        # 生成 catalog.jsonl
$env:DRY_RUN="1"; python runner.py --limit 5; python validate.py --stub   # 冒烟不烧 token
$env:BASE_URL="https://api.deepseek.com"; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="16"; python runner.py                                  # 正式跑，done.jsonl 断点续跑
python validate.py                                                       # 验收
```

- kb-arena 用自己的 `arena.py`，旋钮 `ARENA_N` / `ARENA_K` / `ARENA_R` / `ARENA_CONC`，轮末存档 `state_r*.json`。
- 依赖：`pip install aiohttp`。
- 容错：API 错误体/连接重置自动重试（runner 10 次退避、arena 3 次）；单条失败记 `errors.jsonl` 不炸整批；final JSON 挂了用 revise 稿 salvage 重建条目。

## 消耗的三根杠杆

1. **输入侧**：长 SPEC + 前文摘要 + 随机 nonce 破缓存（前缀永远不同，全价重算）。
2. **输出侧**：max_tokens 拉满 + 字数要求写进 SPEC + reasoning 档。
3. **请求数**：条目 × 遍数 × 并发；arena 是 N×K×R 组合爆炸。

## 验收线（各项目 README 内有明细）

schema 100% 通过 / 交叉引用零死链 / 字数达标 / 重复率 <3% / 抽检事实错误率 <5%。

## 产物阅读

生成的内容已随仓库发布，双击即读：

- [index.html](index.html) — 总入口，链接六个项目
- 各项目 `content/index.html` — 该项目全部条目的可读页面（百科/小说章节/文档/数据集/译文）
- 各项目 `content/entries/*.json` — 原始条目（程序化用）

重新生成阅读页：`node gen_viewer.js`（读取本机工作区的 entries）。

## 运行记录

见 [STATUS.md](STATUS.md)。
