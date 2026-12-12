# kb-novel/README.md

## kb-novel/README.md

### 用途

kb-novel 是方向 B 的长篇连载生成管线：每本书固定 100 章、每章 800–1200 字。管线由三个脚本组成：gen_catalog.py 预生成目录骨架与伏笔登记表（只定目标，不调 LLM）；runner.py 逐章调用 LLM 写正文并滚动维护 SUMMARY 前文摘要——README 口径下逐章生成后的 OOC 核查、伏笔登记、时间线一致性核查由 runner 在章内完成；validate.py 执行终验（章数=books×100、字数区间、伏笔 100% 覆盖）。生成吃长上下文：后期单章 SUMMARY 约 3000 字滚雪球，推荐 deepseek-reasoner。README 给出零成本冒烟（DRY_RUN=1 + validate.py --stub）、按卷分批（--limit 100）、并发红线（CONCURRENCY≤4）、5 本书约 1.5 亿输入 token / 约 700 万输出 token 的消耗估算（口径：输出 700 万含 deepseek-reasoner 推理 token，纯正文 45 万字按 1.5–2 token/字仅约 70–90 万；输入 1.5 亿含 SUMMARY 滚动重发）。

### 参数

- **books**（int (CLI --books, 默认值 README 未给，锚点待回填)）：生成书目数量，每本书固定 100 章，验收线要求总章数 = books×100（如 --books 5 即 500 章）。gen_catalog.py 据此预生成目录与伏笔登记表，作为 runner.py 的确定性目标；取值须为正整数，0 或负数会使目录为空、验收数学失效。默认值未在 README 声明，须从 gen_catalog.py 的 argparse 回填。
- **limit**（int (CLI --limit, 默认值 README 未给，锚点待回填)）：单次调用最多生成的章数（per-invocation 上限，非全局总量）。分批把 SUMMARY 增长限制在单次调用上下文内，避免后期摘要滚到约 3000 字时超出模型窗口；跨调用按卷续跑依赖 runner 跳过已存在章节（README 未明示，锚点待回填，本文档按此假设编写示例）。也用于小批量试跑与预算控制。
- **DRY_RUN**（str (env, '1')）：DRY_RUN=1 时仅 runner.py 不发起真实 LLM 请求，以桩数据走通生成链路；gen_catalog.py 与 validate.py 不消费该 env（示例中统一注入仅为操作便利，validate 的桩模式由 --stub 决定）。必须与 validate.py --stub 配对，混用造成假通过或假失败。非 '1' 值（如 '0'/'true'）行为 README 未定义：若实现为 == '1' 则静默走真实请求烧配额，高危，锚点待回填。
- **BASE_URL**（str (env)）：OpenAI 兼容的 API 端点，runner.py 经它访问模型服务，缺失时在发起任何生成前即失败（README 口径）。端点需能承载滚雪球后的长上下文（SUMMARY 后期约 3000 字加本章 800–1200 字），短上下文服务会截断并破坏连续性核查依据。具体 fail-fast 位置（启动检查 vs 首个请求）待源码锚点。
- **API_KEY**（str (env)）：API 密钥（README 示例 sk-... 形态），由 runner.py 注入请求头完成鉴权。属敏感信息：不得写入文档、不得入库，仅在运行环境中注入；泄露需立即吊销换发。缺失或无效时的行为 README 未明示（预期为请求鉴权失败），fail-fast 点待源码锚点回填。
- **MODEL**（str (env)）：模型名，README 示例 deepseek-reasoner。因 SUMMARY 前文摘要后期单章可达约 3000 字，必须选长上下文模型；选短窗口模型会被静默截断，连续性核查随即失去依据，是本管线最常见的隐性失败原因。是否对 MODEL 做窗口校验待锚点。
- **CONCURRENCY**（int (env, README 建议 ≤4, 默认值未给)）：并行生成的章数，README 建议 ≤4。连续性依赖 SUMMARY 的顺序更新：高并发让 worker 读到陈旧摘要，产生 OOC 或引用尚未生成的伏笔；保连续性优先低并发，或改用 --limit 按卷分批串行跑。默认值待源码锚点回填。

### 边界

CONCURRENCY>4：SUMMARY 竞态——并行 worker 在前序章节摘要落盘前读到旧快照，导致 OOC/伏笔错乱；README 因此规定 ≤4，或按卷分批。
章长越界：任何一章 <800 或 >1200 字，validate.py 即判不通过；验收线是逐章区间，不允许用均值掩盖离群章。
伏笔登记覆盖 <100%：即使正文质量达标 validate 仍失败；登记表由 gen_catalog.py 预生成，runner 每章必须逐条登记。
stub 错配：DRY_RUN=1 的桩产物只能用 validate.py --stub 校验；对桩产物跑不带 --stub 的 validate（或反之）得到假通过或假失败——失败方向（exit≠0 还是显式告警）待 validate.py 源码锚点。
--books 非法（0/负/非整数）：目录为空，验收数学 books×100 失效，runner 无目标可跑；非整数由 argparse type=int 拦截（通用行为），具体实现待锚点。
上下文膨胀：后期 SUMMARY 单章约 3000 字滚雪球，单次长跑可能触达模型上下文上限被截断，截断即丢连续性；按 --limit 100 分批可将其限制在单次调用内。
预算红线：5 本书约 1.5 亿输入 token、输出约 45 万字≈700 万 token（口径：含 deepseek-reasoner 推理 token，纯正文约 70–90 万），未做预算规划直接全量跑会成本失控。
API_KEY/BASE_URL 缺失或无效：预期在发起生成前失败（BASE_URL 的 fail-fast 为 README 口径，API_KEY 行为未明示）；若在请求时才报错，成本已产生，待锚点。
未跑 gen_catalog / 目录缺失：runner 无目标可跑；表现为 fail-fast 还是空跑，README 未定义，待源码锚点。
--limit 非法值：非整数由 type=int 拦截（exit 2，通用行为）；0 与大于剩余章数的行为未定义，待锚点；按卷续跑还依赖 skip-existing 语义（见 params.limit）。
validate 面对不存在产物（runner 未跑/产物被清空）：预期 exit≠0；干净报错与 traceback 的取舍待锚点。
DRY_RUN 取非 '1' 值（'0'/'true' 等）：README 未定义；若实现为 == '1' 则静默走真实请求烧配额，高危待锚点。
gen_catalog 幂等性：重复运行是覆盖还是追加未定义；配套测试以 tmp 目录隔离规避污染，幂等语义待锚点。
跨平台：示例为 Windows PowerShell（runner.py 按 README 的 ..\runner.py 位于仓库根）；配套测试用 sys.executable 与向上探测式路径，POSIX 亦可运行。

### 示例