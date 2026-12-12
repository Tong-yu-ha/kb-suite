# kb-arena/entries/a099.json

## kb-arena/entries/a099.json

### 用途

kb-arena/entries/a099.json 是 kb-arena/entries 目录下的一个 JSON 文档条目，当前按修订稿判定为 skip_provisional：现有证据不足以确认其全部内容均为模板占位符，因此不产出代码文档正文，避免违反真实签名与可运行示例红线。该条目需要补证 B-1 文件大小、B-2 JSON 合法性、B-3 精确占位计数、B-4 title 来源字段、B-5 同目录批量扫描；补证后按分支表定稿：分支 A 确认全文模板占位则 skip，分支 B 含真实字段则按数据 schema 文档化，分支 C JSON 非法标 corrupt，分支 D 空文件标 skip。在定稿前，catalog 记录 skip_provisional、证据字段为 null、word_count=0，不生成正式文档正文。

### 参数

- **status**（string）：当前条目状态为 skip_provisional，表示证据不足暂挂；补证后按分支判定表定稿为 skip / 数据文档化 / corrupt / empty skip，定稿前不得产出代码文档正文。
- **file_size_bytes**（null）：B-1 待补证据；用于确认文件存在性与大小，若为 0 或仅空白则触发分支 D empty skip；当前未记录真实值，catalog 中保留 null。
- **json_valid**（null）：B-2 待补证据；用于判定 JSON 合法性。若 json.load 抛异常则触发分支 C corrupt，不能套用 skip；若合法且占位覆盖全部内容则进入分支 A 复核。
- **real_code_found**（null）：B-3/B-4 待补证据；标志文件是否含 def/class/import 等可执行代码结构。若为 true 则按代码 schema 文档化，不适用 skip；当前为 null。
- **real_data_found**（null）：B-4 待补证据；标志 JSON 是否含非占位真实数据字段。若为 true 且仅部分正文占位则撤销 skip，按数据 schema 文档化；当前为 null。
- **template_placeholder_only**（null）：最终 skip 判据；要求所有非空内容均为模板占位符且 real_data_found=false、real_code_found=false。当前因 B-3/B-4 未确认，不能直接定 skip。
- **placeholder_hits**（null）：B-3 精确计数，口径为 grep -o 命中次数；原稿约 250 记为 placeholder_hits_reported，定稿前应以实际命令输出替换。
- **title_source_field**（null）：B-4 待补证据；用于区分 display_title 立场99 与正文篇号第99篇，catalog 需分开记录 title_source_field 与 display_title。
- **retry_condition**（string）：补证后按分支定稿：A→skip；B→按数据 schema 重跑；C→corrupt；D→empty skip；真实代码走代码 schema，真实数据走数据 schema。
- **batch_trigger**（string）：同目录 a*.json 中 template_placeholder_only 占比 ≥ 50%，或连续 3 个文件同模板占位时，触发批量 skip 复审，避免单文件误判。

### 边界

B-2 JSON 非法：不得标 skip，应标 corrupt 单列处理。
B-1 文件为空或仅空白：标 skip，理由为空文件，不进入占位判据。
B-4 发现真实数据字段：撤销 skip_provisional，按数据 schema 文档化；不得继续作为占位文件跳过。
B-4 发现真实代码结构：按代码 schema 文档化；数据 JSON 也可能无代码结构，不能仅凭无 def/class 就 skip。
B-3 占位计数口径：必须用 grep -o 命中次数；约 250 只是 reported 值，不能作为精确证据。
display_title 与 title_source_field 分离：立场99来自 title 字段，第99篇来自正文占位模板，二者来源不同。
批量联动：同目录 a*.json 占比 ≥50% 或连续 3 个同模板占位时触发批量复审。
retry 条件必须按分支写：真实代码走代码 schema，真实数据走数据 schema，不能笼统 retry。

### 示例