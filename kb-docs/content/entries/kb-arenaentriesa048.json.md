# kb-arena/entries/a048.json

## kb-arena/entries/a048.json

### 用途

kb-arena/entries/a048.json 是 kb-arena 语料库 entries 目录下的一个 JSON 数据条目，不是源码模块，因此不存在可文档化的函数签名或可调用参数列表。本条目按 SPEC 流程先做范围判定：数据条目能否进入 catalog 取决于 SPEC 是否允许数据条目；原稿曾以占位符生成物为由直接标 skip，但修订版审计认定证据不足，状态改为 pending_evidence。在未附文件原文与审计命令输出之前，本条目不编造文件内部结构、不虚构代码签名、也不产出 skip 结论；以下 params 如实登记审计维度，edges 记录决策树边界，examples 与 test 提供可直接运行的审计命令与验证代码。待证据补齐后，再按决策树生成最终 schema 条目或标记 skip。

### 参数

- **byte_count**（int|null）：文件精确字节数，由 wc -c 统计；byte_count==0 触发 empty_file 分支，需 SPEC 增补 skip 条款后方可标 skip；当前审计命令未运行，值为 null。
- **char_count**（int|null）：.text 字段的字符数，由 jq -r '.text' 管道 wc -m 统计；与 placeholder_count 共同计算 placeholder_ratio=placeholder_count×11/char_count，是占位符占比公式的分母；当前待证。
- **placeholder_count**（int|null）：占位符字符串第48篇第0轮正文占位在 .text 中的精确出现次数，用 grep -o 加 wc -l 统计；取代原稿约200次的模糊口径，是 skip 判定的核心输入；当前待证。
- **residual_nonspace_char_count**（int|null）：删除全部占位符并去除空白后的非空字符数；大于 0 说明占位符之间夹带真实正文，必须走 partial 或 manual_review，禁止整条 skip；当前待证。
- **code_signal_count**（int|null）：.text 中代码信号（def/class/import/function/=>/const）的出现次数；大于 0 即存在可文档化代码，禁止全有全无的 skip 判定，需与 non_text_code_signal_count 合并判断；当前待证。
- **non_text_code_signal_count**（int|null）：除 text 以外顶层键值转储为字符串后的代码信号计数；用于回应只审 text 字段的审计盲区，若大于 0 同样阻断 skip；当前待证。
- **score**（number|null）：若顶层存在 score 字段则仅记录取值；语义未定义前绝不作为 skip 证据，score=50 的来源悬空问题由本字段显式登记而不下结论；当前待证。

### 边界

范围边界：a048.json 是 JSON 数据条目而非源码模块；若 SPEC 范围仅限代码与关键函数，应先判 out_of_scope，而不是直接 skip。
空文件边界：byte_count==0 或 keys 为空时进入 empty_file 分支，需 SPEC 增补 skip 条款后才可标 skip。
代码信号边界：code_signal_count>0 或 non_text_code_signal_count>0 时，无论占位符多少都必须 full 或 partial，禁止 skip。
残留内容边界：residual_nonspace_char_count>0 时说明占位符外有真实正文，走 partial 或 manual_review，不得整条跳过。
占位符比例边界：placeholder_ratio>=0.9 且无任何代码信号时才可能判生成物 skip，且必须先有 SPEC skip 条款；约200次的模糊计数不构成证据。
score 边界：score 字段语义未定义，存在与否均不影响 skip 判定；score=50 不得作为结论依据。
证据边界：审计命令未运行前所有字段为 null，任何结论（含 skip 与 full）都不成立，状态固定为 pending_evidence。

### 示例