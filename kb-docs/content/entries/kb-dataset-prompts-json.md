# kb-dataset/prompts.json

## kb-dataset/prompts.json

### 用途

prompts.json 是文档化数据集流水线的提示词注册表，集中定义五个角色模板：draft（数据成员，产出初稿）、review（质检编辑，产出问题清单）、factcheck（核查员，给出核查结论）、revise（按清单与结论闭环修订）、final（输出最终 JSON）。orchestrator 按 draft→review→factcheck→revise→final 顺序逐轮渲染模板，把上一轮产物作为下一轮输入，形成可审计的闭环。模板通过 {SPEC} 注入全局规范，通过 {DRAFT}/{FEEDBACK}/{FACT} 传递轮次产物。集中存放使规范变更只需改一处、所有角色同步生效，避免多份副本漂移；它是 prompt 版本管理与渲染回归测试的单一事实源（此句待源码核验）。

### 参数

- **SPEC**（str）：全局规范片段，注入全部五个模板头部，内容来自 spec 文档（条目 schema、红线与流程约束）。orchestrator 每次渲染前注入；规范与角色解耦：改规范只需改 spec 源文件并重载，模板本身不内嵌规范正文，避免多份副本不一致。【orchestrator 注入逻辑待源码核验】
- **DRAFT**（str）：当前数据稿全文，被 review/factcheck/revise/final 四个模板引用。轮次语义：首轮为 draft 模板产出，后续轮次为上一轮 revise 的修订稿，在 final 模板中即修订稿。渲染前须非空且结构完整，否则下游角色无有效输入；空串场景也须保证占位符被替换而非残留。【轮次状态传递实现待源码核验】
- **FEEDBACK**（str）：review 模板产出的问题清单（prompt 模糊、答案与 rubric 不对齐、难度名不副实、可被一句话套用的模板题），注入 factcheck 与 revise 两个模板。orchestrator 须把 review 输出原文作为 FEEDBACK 传递；revise 模板要求逐条闭环，缺它则修订失去依据。【非空断言待源码核验】
- **FACT**（str）：factcheck 模板产出的核查结论（答案内部自洽、事实可验证、adversarial 攻击向量真实），仅注入 revise 模板。漏传 FACT 会使 revise 缺少核查依据、闭环断裂；orchestrator 应在渲染前断言其非空，并原样注入结论文本、不做摘要改写。【此行为待源码核验】

### 边界

FEEDBACK 为空或缺失时，factcheck/revise 缺少 review 问题清单；orchestrator 必须定义显式行为（报错或跳过），否则闭环审计断裂。【待源码核验】
revise 未逐条闭环时是否重回 review，以及循环终止条件（最大轮数/无新问题/收敛判定）文稿未提；源码必须给出终止条件。【待源码核验】
占位符未命中时，若渲染走 str.format，会抛 KeyError 或残留 {XXX}；{SPEC} 与 {category} 大小写混用是真实风险，需源码统一。【待源码核验】
模板 key 不在注册表时，registry 查找应返回明确错误而非静默空串；需确认报错路径。【待源码核验】
SPEC 注入失败或模板渲染异常时，orchestrator 应有回退/重试/终止策略；文稿未描述。【待源码核验】
final 前置校验：是否校验 FEEDBACK 逐条闭环、FACT 结论是否被采纳，与 revise 的职责切分需源码确认。【待源码核验】
DRAFT 为空或结构不完整时，下游角色无有效输入；渲染前须校验非空，否则示例与测试无法闭环。【待源码核验】
元数据占位符 {ID}/{TITLE}/{category}/{difficulty} 未在 params 收录，因源码未确认；补齐源码后需决定补 params 或删除 purpose 中的说法。

### 示例