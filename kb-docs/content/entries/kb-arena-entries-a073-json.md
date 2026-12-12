# kb-arena/entries/a073.json

## kb-arena/entries/a073.json

### 用途

kb-arena/entries/a073.json 是 a0XX 系列中的 JSON 数据文件。按修订稿判定，其内容为纯占位数据：占位串「第73篇第0轮正文占位」重复出现，剔除占位串后不含任何业务字段值，故依红线 3 判定为 skip-provisional（暂定跳过，待证据转正）。跳过动作唯一锚定红线 3（空文件/生成物跳过）；红线 1 不构成跳过依据，仅排除编造路径——证据不足时不得为占位内容虚构 params/examples/test。证据 E1（可解析性）、E2（顶层结构）、E3（字段清单）、E4（占位精确计数）、E5（非占位占比）采集并复核完成前，本判定为暂定，不得作为终版发布。本条目按输出契约如实记录判定结论、证据采集方案与 §8 转正/回退闭环，不虚构文件真实字段；文件替换为真实正文后，须按数据文件口径重写补全清单，并经 §8 五步校验全部通过方可转 full，任一失败则回退维持 skip。

### 参数

- **placeholder_pattern**（string）：占位串格式为「第N篇第0轮正文占位」，在 a073.json 中以重复正文形式出现；E4 用 grep -o 配合 wc -l 统计出现次数（次数口径），并另记字符数与行数；计数必须引用精确值，禁止「约N次」表述；当前精确计数待采集，采集前所有依赖该计数的结论均为暂定。
- **evidence_plan**（object）：五项证据按序采集：E1 用 json.load 验证可解析性；E2 记录顶层类型（object/array/scalar）与键数或元素数；E3 抽样字段清单（前5条加随机5条）；E4 占位串精确计数；E5 计算剔除占位串后剩余字符占比。五项全部采集并复核后方可发布终版；skip_reason 必须引用证据编号，不得含不可复核量。
- **catalog_record_schema**（object）：skip 文件依红线 3 不产出 entry，catalog 记录 schema 为 {id,title,category,status,skip_reason,evidence,word_count}；status 枚举 full/skip-provisional/skip-confirmed；word_count 语义为文档正文字数，skip 条目无正文记 0，文件内容量由 E4/E5 承载，两义分离不再并存；skip 条目豁免 entry schema 六字段，不构成缺项。
- **promotion_loop**（process）：§8 转正闭环：触发条件为文件内容变更（mtime 或内容哈希变化），检查人为 CI 自动校验加条目 owner 人工复核；按序重跑 E1 可解析、E4 占位计数=0、E3 字段清单非空且每条有类型、E5 非占位占比大于 0，再按数据文件口径产出 entry 与配套 test；全部通过才转 full，任一失败回退并更新 skip_reason 为失败项编号。

### 边界

E1 解析失败：json.load 抛 JSONDecodeError 时，问题不是占位而是文件损坏，判定依据不成立，转人工介入并在 skip_reason 引用 E1。
混合内容：部分条目真实、部分占位时走 §5 矩阵 split——真实条目各产出 entry，占位条目记 skip，catalog 附 split 明细。
占位已替换但字段为空：schema 合法但值为空走 conditional，产出 entry 并在 edges 记「空值」边界；字段缺失或类型错则 skip。
空文件或纯格式（[]、{}）：直接 skip，skip_reason 注明形态，不采集占位证据。
E5 翻转：剔除占位串后剩余内容含业务字段值时，纯占位判定不成立，转 §5 判定矩阵重新决策，禁止沿用旧 skip。
编造诱惑：证据不足时不得虚构 params/examples/test 补齐 entry；跳过动作仅锚定红线 3，红线 1 仅排除编造路径，两者不可互相替代或混用。
转正后再回退：文件变更触发 §8 校验中途失败时维持 skip，skip_reason 更新为失败项编号，catalog 状态回到 skip-confirmed 而非 full。

### 示例