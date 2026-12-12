# kb-dataset/entries/ds-002.json

## kb-dataset/entries/ds-002.json

### 用途

kb-dataset/entries/ds-002.json 是指令遵循客服域语料库中的一条数据集条目（id=ds-002，难度 medium——难度值源码侧无法核实，为草稿自述），以单一结构化 JSON 承载一道客服场景指令题目的全部要素：用户 prompt、标准答案、评分 rubric、常见误解、伏笔与线程、时间线、交叉引用等，供训练数据组装、评测采样与人工评审直接读取，避免要素散落在多文件或多表格中。该条目采用「字段即契约」设计：passes 五段流水线字段记录审核状态，tokens 记录消耗，dedup_key 用于去重。当前内容字段均为「占位」文本，属模板骨架而非可用样本：填充真实内容前，它仅能作为结构参照与校验夹具，不能进入评测集或训练集。本文档对该文件的结构、字段语义、边界条件与配套测试做全量说明，所有源码侧断言已降级标注，catalog 中将其标记为 skip 待填充。

### 参数

- **id**（str）：条目唯一标识，同时作为 dedup_key 使用（草稿自述）。本文件取值为 ds-002，与文件名一一对应；cross_refs 等跨条目引用均以此字符串为准。修改 id 必须同步重命名文件并更新引用，否则去重与依赖图会断裂。
- **title**（str）：条目标题，采用「任务类型·领域·难度」三段式：instruction-following·客服·medium（草稿自述）。领域段须与条目内部分类一致，难度段仅允许 low/medium/high；medium 意味着配套文档须包含边界条件讨论。
- **category_dir**（str）：SPEC 口径的目录分类，本文件为 kb-dataset/entries，用于路由文档目录与目录级 README 汇总。注意与条目内部分类字段（见 entry_category）区分，二者同名风险已在 edges 标注。
- **entry_category**（str）：条目内部分类字段，草稿自述为 instruction-following/客服（源码侧无法核实）。用于把条目路由到对应评测子集；新增分类须先在 catalog 登记，未注册分类会导致目录汇总漏条目或报错。
- **difficulty**（str（探测键））：草稿自述取值为 medium，源码侧无法核实（无原文引文）。消费方一律用 entry.get('difficulty') 探测：键存在则须为 medium，不存在则视为未知，禁止直接下标，否则 KeyError 风险真实存在。
- **prompt**（str）：用户 prompt 字段，要求同时包含场景描述与约束条件（草稿自述，源码侧无法核实）。评测时作为唯一输入喂给模型；answer 与 rubric 不得泄露进 prompt，否则评测结果失效。本文件当前为占位文本。
- **answer**（str）：标准答案字段，评测采样的金标，须与 prompt 一一对应。填充后须同步重算 word_count 与 tokens；本文件声明 word_count=2000 而实际为占位文本，声明值与内容不符，填充时务必修正（此为草稿自述）。
- **passes**（dict[str, str]（草稿自述））：五段流水线状态字段 draft/review/factcheck/revise/final，源码侧无法核实；草稿自述五值全为空字符串，表示尚未走任何审核环节。只有 final 非空才可标记为可发布；任何「已审核」断言在当前状态下必然失败。

### 边界

占位内容风险：definition/mechanism/purpose/prompt/answer/text 全部内容字段为「占位」文本（草稿自述），文件是模板骨架；直接进评测集会得到无意义指标，须先填充并走完 passes 流水线。
声明值失真：word_count=2000、tokens.prompt=0、tokens.completion=0 与实际占位内容不符（草稿自述）；填充后必须重算，否则目录级汇总的数字全部错误。
自引用：cross_refs 包含 ds-002 自身（草稿自述）；自引用在去重/依赖图构建时可能造成环，catalog 生成器须显式过滤自引用。
JSON 语法约束：纯 JSON，无注释、无尾逗号；中文内容须 UTF-8 保存，编辑器误转 GBK 会在读取阶段抛 UnicodeDecodeError（此条可由 open(encoding='utf-8') 行为直接推导，属基本属实）。
schema 漂移：源 examples 条目含 name/detail 字段（草稿自述），而 SPEC 最终 schema 只要求 code/explain；消费方按哪个 schema 解析须先约定，否则运行时 KeyError。
空集合处理：threads=[]、misconceptions 为 3 条占位（草稿自述）——空数组与占位数组在文档生成器中走不同分支，不得把「占位」当真实数据渲染进 README。
占位检测必须精确匹配：is_placeholder 采用 strip 后整串相等判定；子串匹配会把合法包含「占位」二字的内容误判为未填充，填充真实内容后该误判会直接污染 catalog 状态机。
键缺失与占位是两种失败：探测内容字段一律 .get()——返回 None 表示键不存在（结构缺陷），返回含「占位」的串表示未填充（内容缺陷）；直接下标会把前者变成 KeyError，掩盖真实故障类型。
is_placeholder 须防非字符串输入：passes/tokens 是 dict，传入子串判断即 TypeError；函数内 isinstance 防御返回 False，类型校验交调用方，避免把类型错误吞成「未占位」。
运行目录约束：示例相对路径 kb-dataset/entries/ds-002.json 依赖 CWD=仓库根；test 用 Path(__file__) 锚定仓库根，示例须在仓库根运行，否则 FileNotFoundError。
同名不同物：源文件 purpose 字段与本文档 purpose 字段同名异义——对源文件跑占位检测返回空，对文档 JSON 跑会命中真实文本；示例 2 的作用对象必须显式声明为源文件。

### 示例