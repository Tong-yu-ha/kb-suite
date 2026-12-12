# kb-docs/prompts.json

## kb-docs/prompts.json

### 用途

本文件是知识库文档自动化流水线（kb-docs）的提示词注册表，以 JSON 对象形式集中管理五个阶段的 LLM 提示词模板：draft（撰写）、review（编辑审校）、factcheck（对照源码核查）、revise（按清单修订）、final（定稿输出）。模板通过占位符注入运行上下文：{SPEC} 携带条目 schema 与红线、{src} 携带目标文件源码、{ID} 与 {TITLE} 携带条目编号和文件路径、{DRAFT} 携带文档稿、{FEEDBACK} 携带编辑问题清单、{FACT} 携带核查结论。集中存放使五阶段口径统一（同一份 SPEC、红线贯穿始终）、提示词可版本化、调用方可按名取用。流水线语义为：draft 产出文档稿 → review 只出问题清单 → factcheck 逐条核对源码 → revise 全部闭环 → final 只输出符合 schema 的最终 JSON，供下游直接 json.loads 落库。红线（真实签名、示例可跑、pytest 风格、空文件跳过标 skip）写死在模板中，保证任何条目都受同一约束。

### 参数

- **draft**（string（提示词模板））：撰写阶段提示词。注入 {SPEC}、{src}、{ID}、{TITLE} 四个占位符，指令技术文档作者按 schema 产出 purpose≥200字、params≥3（每个 detail≥60字）、edges≥5、examples≥3（可跑、含explain）、counterexample、test，并强调代码必须贴合真实签名、示例可直接跑、test 用 pytest 风格、空文件/生成物跳过并在 catalog 标 skip。
- **review**（string（提示词模板））：编辑审校提示词。注入 {SPEC} 与 {DRAFT}（文档稿），从四个维度挑问题：签名不符、示例不可跑、边界遗漏、口径不一；要求只输出问题清单、不改稿，为 factcheck 提供逐条核对对象。
- **factcheck**（string（提示词模板））：核查提示词。注入 {SPEC}、{DRAFT}、{FEEDBACK}（编辑问题），要求对照源码逐条核对参数名/类型/默认值/异常是否属实，给出逐条结论，作为 revise 的修订依据。注意：模板要求"对照源码"但未提供 {src} 占位符，源码须由调用方另行传入。
- **revise**（string（提示词模板））：修订提示词。注入 {SPEC}、{DRAFT}、{FEEDBACK}、{FACT}（核查结论），要求按清单修订并输出修订后完整文档，全部闭环，不遗留未处理问题。
- **final**（string（提示词模板））：定稿提示词。注入 {SPEC} 与修订稿 {DRAFT}，只输出最终 JSON：{id,title,category,purpose,params,edges,examples,counterexample,test,word_count}，不附加任何说明文字，保证下游可直接解析。

### 边界

占位符大小写敏感：{src} 为小写，{SPEC}/{ID}/{TITLE}/{DRAFT}/{FEEDBACK}/{FACT} 为大写；注入时大小写写错会残留字面占位符，模型收到残缺提示词。
键集合必须恰好为 5 个：拼写错误（如 "draf"）会导致该阶段静默缺失，流水线断链且无报错。
值必须是字符串：数字/null/嵌套对象会导致模板注入失败或输出非提示词文本。
{src} 未注入或为空：draft 提示词将要求模型无源码依据地"贴合真实签名"，直接违反红线 1；须前置校验非空。
revise 缺 {FEEDBACK} 或 {FACT}：变成无反馈修订，问题无法闭环。
final 输出附带说明文字：下游 json.loads 抛 JSONDecodeError，整条作废返工——"只输出JSON"是硬格式约束。
schema 字面量在 \{[^}]*\} 风格正则下会被误判为占位符：final 模板末尾的 schema 字面量 {id,title,...,word_count} 含花括号配对，若用 \{[^}]*\} 正则扫描占位符，会把整段 schema 当作一个"占位符"匹配并误报；而用文档自带的 \{(\w+)\} 正则，schema 字面量本就匹配不到任何内容（逗号中断 \w+），无需剔除。扫描前须确认所用正则风格，或用 只输出JSON：\{.*?\} 精确剔除该片段。
factcheck 无 {src} 占位符：模板要求"对照源码"但未注入源码，调用方须另行提供，否则核查无依据。
注入顺序 hazard：str.replace 顺序注入时，已注入内容（SPEC、源码）中若含 {xxx} 样文本，会被后续 replace 二次改写；须一次性扫描或对已注入片段做转义。
剔除正则的措辞依赖：只输出JSON：\{.*?\} 依赖模板中该措辞的精确全角冒号；模板若为半角冒号或无冒号则剔除失效，须在扫描前确认措辞或改用其他剔除策略。
空文件/纯生成物：按红线 3 跳过，不产出条目，只在 catalog 标 skip。

### 示例