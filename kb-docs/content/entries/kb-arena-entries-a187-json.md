# kb-arena/entries/a187.json

## kb-arena/entries/a187.json

### 用途

该文件是 kb-arena 知识库竞技场中的一条立场条目数据制品，顶层为 JSON 对象，消费方按契约读取 id/title/text/score。text 当前含占位标记，表示正文尚未填充；这是合法数据状态而非跳过理由，消费者必须容错。源码未随稿提供，本文不将草案取值视为已核验硬事实，字段语义以实际 JSON 为准。文档化目的在于明确结构校验、占位检测、评分校验与失败语义，避免将占位文本送入语义分析或用文本长度替代 score。score 采用硬契约：必须为 int 且非 bool，范围 0-100；校验失败统一 raise ValueError。读取时使用 utf-8-sig 处理 BOM，并捕获 FileNotFoundError/JSONDecodeError 以覆盖文件缺失与并发写入截断。本文档 word_count 按中文字符与代码字符合计估算，约 1500。

### 参数

- **id**（str）：条目唯一标识，草案值 'a187'（源码未核验）。作为跨文件引用主键，需全局唯一；id 与文件名 a187.json 不一致时告警；消费方不得依赖编码规则做业务推断。
- **title**（str）：人类可读标题，草案值 '立场187'（源码未核验）。UTF-8 文本；为空或纯空白时展示层回退到 id；解析不得假设 ASCII。
- **text**（str）：正文内容，草案值含占位标记（源码未核验）。占位标记集合为 {'占位','TODO','placeholder'}；null/空/纯空白/含标记均判 PENDING；超 10000 字符截断或流式读取；不得直接用于语义分析。
- **score**（int）：条目评分，草案值 50（源码未核验）。硬契约：必须为 int 且非 bool，范围 0-100；JSON 中 50.0 无效；缺失/类型错误/越界统一 raise ValueError，不静默默认。

### 边界

text 为 null、空串或纯空白时，text_state 返回 PENDING，不得走 READY 分支
text 含任一占位标记（'占位'/'TODO'/'placeholder'）时判 PENDING；标记文案变更必须同步更新 markers，否则视为契约破坏
score 为 bool（True/False）时，即使 isinstance(True,int) 为 True 也必须拒绝
score 为 float（如 50.0）时拒绝，不做隐式 coerce
score 缺失、类型错误或越界 0-100 时统一 raise ValueError，禁止静默使用默认值
id 与文件名 a187.json 不一致时告警并标记数据不一致
跨文件存在重复 id 时主键冲突，隔离该条目并告警
title 为空或纯空白时，展示层回退到 id
文件带 BOM 时必须用 utf-8-sig 读取；非 UTF-8 或并发写入读到半截 JSON 时捕获 JSONDecodeError
顶层不是 JSON 对象时 raise ValueError，所有字段访问前先做结构校验
text 超过 10000 字符时截断或流式读取，防止内存溢出

### 示例