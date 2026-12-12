# kb-cs/prompts.json

## kb-cs/prompts.json

### 用途

kb-cs/prompts.json 是知识库文档化流水线（kb-cs 目录）的提示词注册表，以纯 JSON 数据文件形式集中存放五个阶段的提示模板：draft（起草）、review（编辑挑错）、factcheck（事实核查）、revise（按清单修订）、final（终审输出）。模板通过 {SPEC}、{SUMMARY}、{ID}、{TITLE}、{CATEGORY}、{DRAFT}、{FEEDBACK}、{FACT} 等大写占位符声明注入点，编排器在运行时用条目 schema、前文摘要、上一稿、编辑问题清单、核查结论逐一替换，从而把「条目数据」与「流程编排」解耦：调整流程风格只改模板，所有条目共用同一套口径。文件本身不含可执行逻辑，属于配置型数据，供按阶段取用，保证同一仓库内各条目的生成、核查、交付格式一致。本条目依据所提供的源码内容整理；因未附 prompts.json 原文，凡涉及占位符精确集合的断言一律采用白名单/子集校验，避免把未核验假设固化为事实。

### 参数

- **draft**（string（prompt 模板））：起草阶段模板，角色为百科作者。输入注入 {SPEC}（条目 schema 与流程）、{SUMMARY}（前文摘要，保持风格与术语一致）、{ID}/{TITLE}/{CATEGORY}（本条目元数据）。产出要求：definition ≥150字、mechanism ≥300字、examples ≥3个（detail≥80字）、qa ≥5组（q≥30字、a≥150字）、cross_refs ≥5个（只能用 catalog 中真实 id，倾向同子类）、misconceptions ≥3个（why≥60字），总字数≥2000，并禁止编造具体数字/论文/言论。占位符集合以模板原文为准，至少包含上述大写占位符。
- **review**（string（prompt 模板））：编辑复核模板，角色为编辑。注入 {SPEC} 与 {DRAFT}（上一稿），逐条挑错：事实可疑处、空洞段落、死链风险、字数不足项；只输出按严重度排序的问题清单，明确不要重写正文。用于在 factcheck 之前收敛结构性问题，把「挑错」与「改错」分离。
- **factcheck**（string（prompt 模板））：事实核查模板，角色为事实核查员。注入 {SPEC}、{DRAFT}、{FEEDBACK}（编辑问题清单），对每条问题给出三态结论：确认无误 / 需修正（附修正内容）/ 无法核实（应改写为「存在多种说法」）。防止把未证实断言固化进条目，为 revise 提供可执行的修正依据。
- **revise**（string（prompt 模板））：修订模板，角色为作者。按 {FEEDBACK}（编辑问题）与 {FACT}（核查结论）修订 {DRAFT}，输出修订后的完整正文，规格同 draft 阶段，要求全部问题必须闭环——每条反馈都能在新稿中找到对应处理，不得遗留未回应项。若模板原文还声明 {SPEC}，编排器应一并注入；渲染器不得依赖 str.format 对多余 kwargs 的静默容忍。
- **final**（string（prompt 模板））：终审模板，角色为终审。只接收 {DRAFT}（修订稿），只输出一个合法 JSON 对象，字段为 id,title,definition,mechanism,examples,qa,cross_refs,misconceptions,word_count，代码块外不得有任何文字。是流水线的最终交付格式，下游解析依赖此约定。

### 边界

字面花括号/转义：模板正文若含未转义 {...}（例如 schema 描述），str.format 会抛 KeyError/ValueError；应使用只替换大写占位符的渲染器，或把字面括号写成 {{ }}，并在渲染后扫描残留。
漏传占位符：渲染器遇到 {CATEGORY} 等未注入变量应抛 KeyError 并中止，不能让字面占位符进入提示词；str.format 缺参虽会抛 KeyError，但若用宽松替换则必须显式检查。
多传/错传静默通过：str.format 忽略集合外 kwargs，编排器传错键名不会报错，只留下未替换占位符；应让渲染器按模板实际占位符集合校验上下文，而非依赖 format 的静默容忍。
final 输出非 JSON：模型若在 JSON 对象外附加说明文字，下游 json.loads 直接抛错；final 模板要求只输出一个 JSON 对象，解析方需严格校验并支持重试。
cross_refs 死链：draft 模板要求 cross_refs 只能用 catalog 真实 id，模型仍可能幻觉；final 产出后必须用 catalog 校验引用存在性，失败回退 revise；本条目自身 id 也应锚定 catalog。
{SUMMARY} 为空：首条目无前情摘要时，应传空字符串或显式风格说明，避免渲染出 '{SUMMARY}' 字面量；multi-entry 一致性依赖该占位符，不能因空值跳过。
模板与 SPEC 漂移：SPEC 条目 schema 与 draft 模板内嵌下限若不同步，产出会同时不满足两处口径；测试应只断言必需占位符子集，不把精确集合当事实。
review 越权重写：review 模板明确只输出问题清单，不要重写；若被改成直接给重写稿，将跳过 factcheck/revise 闭环，核查结论缺失。
生成物重复文档化：目录级 README 由文件条目汇总生成（可选第二遍），生成物应跳过并在 catalog 标 skip，避免把产物当源文件再次展开。

### 示例