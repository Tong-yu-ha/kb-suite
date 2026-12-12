# kb-arena/entries/a039.json

## kb-arena/entries/a039.json

### 用途

该文件为 kb-arena/entries/a039.json，内容是确定性模板占位串「第39篇第0轮正文占位」的纯重复。除 text 字段外没有语义字段、源码、结构化数据或可执行内容，按 SPEC 红线 3 判定为生成物，跳过正常文档化。扫描脚本 scan_a039.py 通过 JSON 解析、占位正则匹配、唯一模式去重、去除占位后残余空白、以及非 text 语义字段为空等机器判据确认其纯占位属性；若后续 text 或其他字段出现可解析代码块、schema/配置/API 描述或结构化数据定义，则恢复为正常条目并按成稿 schema 产出。目录级 README 在 Skipped 小节登记本条目，不计入成稿条目数与 word_count 合计，另计 skip_count。

### 参数

- **PATH**（pathlib.Path）：扫描脚本读取的 JSON 文件路径，指向 kb-arena/entries/a039.json；read_text 以 UTF-8 解码后交给 json.loads 解析，用于判定 valid_json 与提取 text 字段。
- **PLACEHOLDER_RE**（re.Pattern）：正则表达式 r'第[0-9０-９]+篇第[0-9０-９]+轮正文占位'，用于 findall 统计占位出现次数、sub 去除占位后计算残余，并通过 set 去重得到唯一占位模式。
- **text**（str）：来自 data['text'] 的字符串字段，是占位串唯一承载位置；扫描时检查其类型、匹配次数、去除占位后残余空白以及是否含随机乱码，以决定是否 skip。
- **semantic_fields**（list[str]）：除 text 外所有非空字段名列表；若非空则说明存在语义增量，不满足 pure_placeholder，需人工重审完整字段清单。

### 边界

JSON 解析失败：不 skip，转人工/重新抓取。
text 之外存在非空语义字段：不 skip，重审完整字段清单。
占位串存在全半角/括号变体且去除后残余非空：不直接 skip，需人工判定是否模板产物。
text 为空字符串：按空文件处理，不按占位生成物 skip。
占位模式唯一但残余含随机乱码：不满足 pure_placeholder，不 skip。
恢复条件触发：从 skip 转为正常文档化并按成稿 schema 产出。

### 示例