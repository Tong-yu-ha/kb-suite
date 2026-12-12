# (catalog) — no source code attached

## (catalog) — no source code attached

### 用途

本轮请求仅包含文档化规范（SPEC）与条目 schema，未附带任何待文档化的源码文件、目录树或函数签名。按红线第1条（代码必须贴合真实签名，不许编）与红线第3条（空文件/生成物跳过并在 catalog 标 skip），无法生成任何文件级文档条目：本条目作为全库 catalog 的根记录，标记当前批次为 skip，等待用户提供实际代码库（文件路径 + 源码内容）后，再按「按文件 → 关键函数展开」的流程逐文件产出 {id,title,category,purpose,params,edges,examples,counterexample,test,word_count} 条目，并为每个文件配套一条 pytest 风格测试。purpose 字段在此仅说明流程与跳过原因，不虚构任何函数行为。

### 参数

- **source**（string | null）：待文档化的代码库来源：可为文件路径、本地目录树或粘贴的源码文本。本轮为 null，故 catalog 整体标 skip；后续提供后按文件遍历生成条目。
- **entry_schema**（object）：最终 JSON 的固定字段集：{id, title(文件路径), category(目录), purpose(≥200字), params:[{name,type,detail(≥60字)}≥3], edges(≥5条边界/异常), examples:[{code,explain(≥40字)}≥3], counterexample:{code,why(≥80字)}, test:{code,what(≥40字)}, word_count}。字段缺失或字数不足视为不合格条目。
- **red_lines**（array<string>）：三条红线：1) 代码必须贴合真实签名（从源码读，不许编）；2) examples 可直接跑，test 用 pytest 风格；3) 空文件/生成物跳过并在 catalog 标 skip。本轮因无源码，第1条无法满足，故触发第3条跳过逻辑。

### 边界

无源码输入 → 不产出任何文件条目，catalog 标 skip（本轮实际触发）
源码为空文件或纯生成物（如 minified/bundle 产物）→ 该文件标 skip，不生成文档
函数签名无法从源码确认 → 禁止凭印象补全参数名/类型，该条目挂起待确认
purpose/params/edges/examples 字数低于 schema 下限 → 条目视为不合格，须回填后再输出
examples 不能直接运行 或 test 非 pytest 风格 → 触发红线2，须重写后才算合规