# kb-arena/entries/a133.json

## kb-arena/entries/a133.json

### 用途

kb-arena/entries/a133.json 是知识库竞技场语料库中的一条 JSON 数据条目，经守卫测试核实为占位生成物：其 text 字段仅由「第N篇第M轮正文占位」类占位串重复构成，重复次数由守卫测试运行时统计、本记录不落静态数值；文件不含任何函数、类或可执行签名，无可文档化的代码对象。按 SPEC 红线 3，此类生成物不进入全量文档化流程，本条目在 catalog.json 中以 status=skip 标记，观察明细（键集、title、score、text 构成）移交配套守卫测试运行时观测，不写入 catalog。恢复条件有三：text 被替换为真实正文、字段集新增 code/params 等可执行字段、或占位变体 leftover 判定为真实内容；迁移责任归同一提交作者，须按完整 schema 补全文档并改写守卫测试中已失效的断言。字面核对由 pytest 执行闭环：全绿即核对通过，红则以 jq 摘录输出为准修正 catalog 与测试。

### 参数

- **id**（string）：条目唯一标识，文档稿断言值为 a133，由守卫测试 test_a133_text_is_placeholder_only 中 data["id"] == "a133" 锁定；该值参与 catalog slug 生成（kb-arena-entries-a133-json），源码若变更须同步修正 catalog 与测试，防止记录绑定断裂。
- **title**（string）：条目标题，文档稿断言值为「立场133」，由守卫测试 test_a133_observed_facts 断言锁定；本修订环境未附文件原文，字面核对以 pytest 绿红语义为准：绿即通过，红则以 jq 摘录输出为准修正断言，不得凭 prose 预填或臆改。
- **text**（string）：正文字段，占位构成的核心观测对象；守卫测试以正则 第\d+篇第\d+轮正文占位 动态提取模式串（覆盖篇号/轮号变体），要求 search 命中、replace 后 leftover 为空、出现次数 ≥2；text 为空串或非字符串时维持 skip 但触发人工确认分支，不抛裸 KeyError。
- **score**（number）：条目评分，文档稿断言值为 50，由守卫测试 test_a133_observed_facts 中 data["score"] == 50 锁定；该字段对占位条目无文档化语义，仅作字面事实锁定，防止占位条目被误纳入打分或排序逻辑；值变化时以源码为准修正断言。

### 边界

text 缺失：data.get("text") 为 None 时断言失败并提示「既非占位也非正文，语义不明，需人工裁决」，不抛裸 KeyError。
text 为空串或非字符串：维持 skip 决策但触发人工确认，断言消息明确区分两种情形，避免静默通过。
text 被替换为真实正文：占位正则 search 失败或 leftover 非空，触发 resume_condition 第 1 条，须移出 skip 并按完整 schema 文档化。
键集变化：set(data) 不再等于 {id,title,text,score}；若新增 code/params/functions 等可执行字段即报警，提示撤销 skip。
占位变体：text 含占位串以外内容（leftover 非空）时报警，需人工判定是真实正文还是占位变体；篇号/轮号变化仍匹配属合理 tripwire，不算假失败。
文件缺失或布局假设失效：ENTRY.is_file() 为假时断言「源文件不存在——布局假设失效或文件被移动」，防止守卫测试因路径错误静默失效。
catalog 契约缺失：catalog.json 不存在或顶层缺 entries 键时断言，提示先按文档契约落地，再校验 skip 记录。

### 示例