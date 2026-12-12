# kb-arena/entries/a150.json

## kb-arena/entries/a150.json

### 用途

kb-arena/entries/a150.json 是条目库第 150 号条目文件，JSON 格式，顶层字段含 id、title、text、score（以源码 keys 实测为准，不作穷举断言）。经全量核查，其 text 字段由占位单元「第150篇第0轮正文占位」加全角句号重复构成，不含函数、类、接口、配置项或可执行逻辑；score 等元数据不代表内容质量。按 SPEC 红线 3，本条目登记为 skip：保留目录归属与跳过原因，待真实源码落地后按同一 schema 补全。skip 态不产出文档化正文，word_count 计 0；本档案附带可运行的占位检测测试，用于流水线自动拦截同类脚手架文件，防止把占位文本误当正文文档化。

### 参数

- **text**（str）：条目正文字段。本条目中其值仅由占位单元与全角句号重复构成，不含实质内容；文档化流程读取该字段后应触发 skip 判定，而非提取函数签名或代码结构。这是判定 skip 的唯一依据字段；具体字符集与长度须以源码留痕输出为准。
- **id**（str）：条目唯一标识，与文件名对应；catalog 以文件路径为主键，id 仅作辅助核对。detail 中「以路径为主键、不一致告警」是流程约定，非源码事实；本稿不硬编码具体值，留痕后核对。
- **title**（str）：显示标题，仅用于目录展示与检索，不参与 skip 判定。即使 title 形如正式标题，也不能据此认为 text 有实质内容，判定逻辑只依赖 text 字符集；具体值留痕后核对。
- **score**（int）：生成侧元数据，是占位脚手架的一部分，不代表评审得分或内容质量，禁止用 score 高低推断是否文档化或跳过；类型与值须以源码留痕为准，若为字符串则类型断言需修正。

### 边界

文件不存在：read_text() 抛 FileNotFoundError；entry_path() 先 is_file() 再读取，缺失时归 skip 原因 file_missing。
text 为空串：若无 text != '' 守卫，set('') <= set(unit+'。') 恒真会把真空文件误判为占位；本稿代码带守卫，空串归独立 skip 原因 empty，与 placeholder 区分。
JSON 语法损坏：json.loads 抛 JSONDecodeError，应归 skip 但原因记为 parse_failed，与占位区分。
占位单元变体：上游模板若改为无句号、半角标点、插入换行或编号数字超出 {0,1,5}（如第152篇、第150篇第2轮），字符集包含判定会假阴性逃逸；需升级为 ^(UNIT[。]?)+$ 全等或占位单元占比阈值。
混合内容：text = 占位单元 + 真实代码时字符集为超集，判定为真实条目且无二次校验；流水线须做剥离 UNIT 后残留检查，混合内容进人工复核队列。
score/title 存在不等于有内容：不得因 score=50 或 title 像标题就撤销 skip 判定，判定只依赖 text 字符集。
编码问题：文件若为 GBK 等非 UTF-8 编码，read_text(encoding='utf-8') 抛 UnicodeDecodeError，需先探测编码。
顶层字段非穷举：purpose 只断言顶层字段含 id/title/text/score，不穷举；实际含时间戳、轮次等字段时以 set(data.keys()) 实测为准。

### 示例