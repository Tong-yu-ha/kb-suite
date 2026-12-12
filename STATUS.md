# 运行记录（真实数据，天翼 xing4.1-preview）

## 已完成

| 项目 | 产物 | 验收 | 烧掉 token |
|---|---|---|---|
| kb-translate ×3 实例 | 180 段译文（各 60 段，30MB 语料/实例） | 53/60、53/60、42/60（FAIL 为 salvage 条目，字段缺译文全） | **5190 万** |
| kb-docs | 226 篇文档（清洗后 catalog） | 85/226（同 salvage 模式） | 872 万 |

## 运行中

| 项目 | 进度 | 备注 |
|---|---|---|
| kb-cs | ~150/1764 | 并发 8 |
| kb-novel | ~138/500 | 并发 8 |
| kb-dataset | ~489/2400 | 并发 16 |
| kb-arena | round 2/10 | 12 路，state_r1.json 断点 |
| kb-docs | 119 条（终态） | 验收 OK=84/FAIL=34，FAIL 为 salvage 条目 |

产物已推仓库（content/index.html 阅读器 + entries JSON），双击 index.html 即读。

## 累计

- 落盘口径：约 9600 万 token（usage.jsonl 汇总）
- 真实累计（含在飞 + arena 未记账 + reasoning）：约 1.2–1.3 亿
- 速率：约 1000 万+/小时

## 运维教训（踩过的坑）

1. **final 提示词字面 `{...}` 必须转义 `{{...}}`**——str.format 会当字段解析，KeyError。
2. **API 高并发返回错误体（无 choices 键）**——call() 必须把"choices 缺失"当可重试错误，否则 KeyError 炸整批。
3. **本机网络层掐高并发连接**（WinError 1236）——超 32 路总并发触发；工作档 8–16 路/套。
4. **进程会被外部机制周期性杀死**（已发生 5 次）——done.jsonl/state_r*.json 断点续跑是生命线；监督链（supervisor+auditor 双智能体）自愈。
5. **salvage 兜底**：final JSON 挂了用 revise 稿重建条目（译文保得住，字段可能缺）。
6. **validate.py 容错**：salvage 条目缺 id/字段，验收脚本必须 .get() 兜底。
7. **docs catalog 混入 entries 文件**——gen_catalog 扫描时排除 entries/ 目录。
