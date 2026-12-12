# kb-arena/entries/a174.json

## kb-arena/entries/a174.json

### 用途

kb-arena/entries/a174.json 是 kb-arena 语料库 entries 目录下接受 SPEC 全量文档化扫描的条目文件。按文档稿口径，该文件为整篇生成式占位物：仅含 id、title、text、score 四个字段，text 由同一占位句「第174篇第0轮正文占位。」精确重复（文档稿称数百遍）构成，不含任何函数、类、方法或可执行逻辑；title 字段值「立场174」是语料立场标签而非文件路径，文档化以实际路径 kb-arena/entries/a174.json 为准。必须声明：本会话未能读取该文件本体，上述取值断言（score=50、title 值、重复次数、字段集合）全部未经核验，status=skip 为暂定状态；闭环路径为示例 1 的 dump 脚本输出实际键集合与 text 特征，再由统一判定函数 is_whole_placeholder 做精确重复复核。若复核通过，本条目按红线 3 保留 skip 并由 skip_reason 记录原因，供目录级 README 汇总时过滤；若复核失败，则 skip 判定作废，须按完整 schema 重新文档化。

### 参数

- **id**（string）：条目唯一标识，按文档稿口径值为 'a174'，与文件名 a174.json 一一对应，是 catalog 索引主键；该取值未经 dump 核验，文档中所有关于本字段的断言均标注待核验；skip 判定后仍保留该字段，以便追溯占位条目与后续真实条目之间的对应关系。
- **title**（string）：schema 要求 title 为文件路径，本条目以实际路径 kb-arena/entries/a174.json 为准；文档稿口径称 JSON 内 title 字段值为「立场174」，属语料立场标签而非路径，与 schema 约定不一致，该取值待 dump 核验；若后续轮次文件结构变化，须同步修订本条目。
- **text**（string）：正文字段，按文档稿口径全部内容由「第174篇第0轮正文占位。」精确重复构成，无换行、无段落、无代码 token；占位判定一律走 placeholder_detect.is_whole_placeholder 的精确重复校验，字符集包含校验已废弃；字段存在性、内容与类型均待 dump 核验，空正文、缺失或非字符串属真实边界，见 edges。
- **score**（number）：数值元数据，按文档稿口径值为 50（未核验），与代码行为无关，仅用于语料排序或筛选；test 以 isinstance(score, (int, float)) 且排除 bool 做 JSON 层类型双兼容；score 缺失、null 或非数值不影响 skip 判定，但类型漂移须记入 skip_reason；不得误读为代码质量或覆盖指标。

### 边界

text 为空串：is_whole_placeholder 返回 False，按红线 3 以「空」为由 skip，不走占位分支；test 以 pytest.skip 显式处理而非断言失败。
text 缺失或顶层非对象：json.loads 后取字段抛 KeyError，或解析阶段抛 JSONDecodeError，记录 skip 原因「结构异常」后终止文档化。
score 缺失/null/非数值：不参与 skip 判定，但 params 类型漂移须记入 skip_reason，且 test_score_is_number 显式失败以暴露漂移。
局部占位（真实前缀+占位后缀）：精确重复校验失败，不得按整篇 skip，标 partial 待重扫。
占位前缀+真实后缀：startswith 可通过但精确重复失败；若残留 startswith 口径会误判为整篇占位，必须以精确重复为准。
文件缺失：示例 1 抛 FileNotFoundError，test 以 pytest.skip 与 pytest.raises 显式处理，不静默通过。
字符集碰撞：真实文本恰由占位句字符构成（如「第第第第」）可骗过字符集包含校验，精确重复校验不受影响；判定必须用后者。
非 UTF-8 或 JSON 解码错误：read_text 抛 UnicodeDecodeError、json.loads 抛 JSONDecodeError，属解析边界，skip 原因记「不可解析」。

### 示例