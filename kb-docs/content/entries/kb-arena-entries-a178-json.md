# kb-arena/entries/a178.json

## kb-arena/entries/a178.json

### 用途

kb-arena/entries/a178.json 是知识库竞技场条目目录下的一条数据记录；本稿仅作为 schema 样例与消费边界说明，不是已证实的事实文档。审查上下文中未提供该文件真实源码，因此 id/title/score 的具体值、text 的重复次数与结构均未从源码证实，只能按文件名与提示作推断。text 被提示为「第178篇第0轮正文占位。」的机械重复，属生成占位物；按红线 3，catalog 建议 skip（或 pending 待替换）。下游消费方应：显式以 utf-8-sig 读取、用 id 做 join key、对 text 做非空纯占位校验后再决定是否消费、把 score 当不透明指标并做类型防御、用 setdefault 容忍未来字段缺失。word_count 统计口径为中文字符+英文单词（不含代码块）；因无法核验，当前置 0 表示未核验。

### 参数

- **id**（string（推断））：条目主键；值未从源码证实，仅由文件名 a178.json 推断为 a178。在目录内应唯一，聚合脚本以它为 join key；命名不应含路径分隔符。消费方只能把它当不透明字符串，不能据此反推 title。
- **title**（string（推断））：展示用标题；值未从源码证实。不得由 id 推导 title，也不得由 title 推导 id；任何映射必须来自已验证的对照表。title 可能跨轮次非唯一，因此不能作主键。
- **text**（string）：正文字段；提示称其为「第178篇第0轮正文占位。」的机械重复，具体重复次数与是否无换行未证实。消费前必须用非空纯占位校验；读取用 utf-8-sig 以容忍 BOM。
- **score**（number（未证实，可能漂移））：数值评分；值未从源码证实，语义、范围、排序方向未知，只能当不透明指标。消费方应先做类型防御（None/str/bool 均需分支），不要断言具体常量。

### 边界

text 为占位：任何未校验直接把 text 当真实正文输出、入库或向量化的路径都会污染语料；必须先用非空纯占位校验。
空串边界：纯占位校验式 `text == unit * (len(text)//len(unit))` 对空串会误判 True，必须先 `if text` 再比较。
score 语义未定义且类型可能漂移：不要假设 0-100 分制或越大越好；遇到 str/None/bool 要单独处理。
BOM/编码：JSON 为 UTF-8 中文，未用 utf-8-sig 时 BOM 会让 json.load 抛 JSONDecodeError；Windows 下未指定 encoding 也可能乱码。
字段缺失/新增：流水线未来补字段时旧条目可能缺键，消费方须用 data.get(key, default) 或 setdefault 兜底。
title 与 id 不可互推：两者映射需查表；禁止用「立场+篇号」之类的字符串规则互相推导。
文件级异常：文件缺失、权限错误、目录下 id 重复、部分占位混排（尾块非整倍或内容不同）都应在进入真实消费前失败或告警。

### 示例