# SPEC — 计算机科学百科条目规范

## 条目 schema（最终 JSON 必须满足）

| 字段 | 要求 |
|---|---|
| `id` | 等于 catalog 里的 id |
| `title` | 等于 catalog 里的标题 |
| `category` | 分类路径，如 `网络/传输层` |
| `definition` | ≥ 150 字，面向非专业读者 |
| `mechanism` | ≥ 300 字，讲清工作原理、内部步骤 |
| `examples` | ≥ 3 个，每个 `{name, detail}`，`detail` ≥ 80 字 |
| `qa` | ≥ 5 组，每组 `{q, a}`，`q` ≥ 30 字，`a` ≥ 150 字 |
| `cross_refs` | ≥ 5 个，必须是 catalog 中真实存在的 id |
| `misconceptions` | ≥ 3 个，每个 `{wrong, why}`，`why` ≥ 60 字 |
| `word_count` | ≥ 2000（中文字符计） |
| `passes` | 记录五遍的 token 用量 |
| `tokens` | `{prompt, completion}` 合计 |

## 质量红线

1. 不确定的事实宁可写「存在多种说法」，禁止编造具体数字、论文、人物言论。
2. 交叉引用只指向同领域或强相关的条目，不许死链。
3. 每条必须独立成文：读者只看这一条也能懂，不依赖其他条目。
4. 术语首次出现给一句白话解释。
