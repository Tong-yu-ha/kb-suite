# kb-arena/entries/a064.json

## kb-arena/entries/a064.json

### 用途

kb-arena/entries/a064.json 是 kb-arena 知识库条目库中的第 64 号条目文件，纯数据 JSON，顶层含 id、title、text、score 四个字段。text 字段当前为占位串「第64篇第0轮正文占位」的高频机械重复，无换行、无实质语义，属生成阶段占位产物而非可消费的文档源文件；score 取 50，仅反映条目尚未完成内容生产。按红线 3，本条目判定为 skip——skip 是 catalog 层的动作，不在条目 schema 内，本文档在 purpose 与 edges 中给出判定依据，catalog 据此标记。本条目无业务逻辑可写，故本文档不产出业务级文档，而是记录占位识别规则与配套检测脚本：统一判定标准为占位覆盖率 ratio（占位命中字符数 / text 总字符数），ratio==1.0 即纯占位 → skip；0<ratio<1.0 混合内容 → document 并告警；text 缺失、空串或非字符串 → 保守 skip。需声明两点：源文件为纯数据 JSON，不存在函数签名，文中 classify_entry 等为文档附带检测脚本（非源码导出）；字段取值（id/title/score/占位串）为文档稿断言，未附源摘录，接入真实仓库后须先核对再定稿。word_count 口径：purpose、params.detail、edges、examples.explain、counterexample.why、test.what 六字段字符总数（不含代码），本稿为 1650。

### 参数

- **id**（string）：条目唯一标识，值为 "a064"（断言，待源文件核对），与文件名 a064.json 对应；下游流水线以该字段关联 catalog 与正文文件，任何重命名必须同步更新此字段，否则破坏条目与文档的映射关系。
- **title**（string）：条目标题，值为 "立场64"（断言，待源文件核对）；仅用于展示与检索，不参与 skip 判定；title 与 id 的语义对应（64 ↔ a064）为人工命名惯例，缺少校验机制时可能不一致；catalog 发现 id/title 与文件路径冲突时以文件路径为准并记录告警。
- **text**（string）：条目正文，当前为占位串「第64篇第0轮正文占位」重复数百次，无换行、无实质语义；判定不设长度阈值，而以占位覆盖率 ratio 为准：占位命中字符数占 text 总字符数的比例，ratio==1.0 视为纯占位产物 → skip；text 缺失、空串或非字符串（None/list/number）时保守 skip，type 守卫先行，不得抛 TypeError。
- **score**（number）：条目质量分，当前为 50（断言，待源文件核对）；数值型元数据，不参与 skip 判定——占位状态已由 text 覆盖率决定，score 缺失或为 null 时仅记录为 null，不得据此放行或拦截条目，避免元数据侧缺失与内容侧缺失采取两套待遇。

### 边界

本条目 text 为纯占位（ratio==1.0）→ 判定 skip；skip 是 catalog 层的动作，不在条目 JSON 内，本文档在 purpose/edges/test 中给出判定依据，catalog 据此标记。
判定统一以占位覆盖率 ratio 为准：ratio==1.0 → skip；0<ratio<1.0 → document 并附占位告警；ratio==0 → document；edges、params、示例代码三处口径一致，不再并存多套标准。
text 缺失、空串或非字符串（None/list/number）→ 保守 skip（fail-safe），type 守卫先行，不得让 findall 抛 TypeError。
score 缺失或为 null → 不影响判定，仅记录为 null；score 不作为 skip 信号，内容侧缺失保守 skip、元数据侧缺失只记录，方向统一。
占位模式分两层：核心正则「第\d+篇第\d+轮正文占位」覆盖家族版本变化（如第65篇第1轮），参与 ratio 判定；扩展模式（待补充/TODO/placeholder/TBD）仅触发告警，不计入 ratio，避免误伤含这些词的真实正文。
JSON 解析失败（非 UTF-8 编码、尾逗号、结构损坏）→ 捕获 json.JSONDecodeError 并标记 corrupt（区别于 skip），交人工修复后重跑。
id/title 与文件路径不一致（如 id=a065 但文件名 a064.json）→ 以文件路径为准，catalog 记录告警。

### 示例