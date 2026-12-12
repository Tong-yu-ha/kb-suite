# kb-docs/README.md

## kb-docs/README.md

### 用途

kb-docs/README.md 是「方向 C — 代码库全量文档化」子项目的入口说明文件，向执行者交代 gen_catalog.py → runner.py → validate.py → pytest 的跑法与验收口径。gen_catalog.py 扫描目标仓库，把每个源文件连同源码写入 catalog.jsonl；单文件超过 512KB 的按 README 规则跳过并标 skip。runner.py 读取 catalog 逐条调用大模型生成文档条目，支持 DRY_RUN 干跑、--limit 限量，以及 BASE_URL/API_KEY/MODEL/CONCURRENCY 控制 API 行为与并发度；runner.py 的输出文件名/路径是本条目必须补齐的契约条款，本稿以 entries.jsonl 占位，正式跑前须以 runner.py --help/源码为准。validate.py 校验生成结果，--stub 可在未接 API 时做结构校验；最后把条目里的 test.code 落盘为 test_<id>.py 后用 pytest 跑配套测试。本条目未随附四个源码文件，凡未核验的参数名、默认值、输出文件名、扩展名过滤、skip 计数与 validate 判定机制均标【需源码】，不得把示例占位当作已核验事实。

### 参数

- **REPO_PATH**（str（gen_catalog.py 位置参数））：gen_catalog.py 的位置参数，指定被扫描的目标仓库根路径。扫描器递归遍历该路径下的文件，把每个文件（含源码）序列化为一条 JSON 写入 catalog.jsonl；单文件超过 512KB 的按 README 规则跳过并标 skip。传参前应确认仓库里没有超大生成物或空文件/生成物是否按 SPEC 跳过；实际 argparse 参数名、个数与过滤规则【需源码】。
- **DRY_RUN**（env var（string，值为 "1" 开启））：runner.py 读取的环境变量，值为 1 时进入干跑模式：只按 catalog 顺序打印将要处理的条目与计划调用的参数，不发起任何真实 API 请求、不消耗 token。典型用法是配合 --limit 与 validate.py --stub 做零成本冒烟，先验证 catalog 读取、runner 接线、validate 逻辑是否正确，再配置 BASE_URL/API_KEY 正式跑量。实际变量名与触发值【需源码】。
- **BASE_URL**（env var（URL 字符串））：模型推理 API 的服务端点，runner.py 据此拼接请求地址。README 中以省略号占位，正式跑前必须替换为真实地址，否则请求会打到错误网关或直接失败；DRY_RUN 模式下该变量不生效。设置后建议先用 --limit 1 试一条确认连通，再放开全量，避免整批条目因网关错误而重跑。实际变量名与拼接规则【需源码】。
- **API_KEY**（env var（string，sk- 前缀密钥））：调用推理 API 的鉴权密钥，README 示例以 sk-... 占位；sk- 前缀只是示例占位，不一定是真实约束。缺失或无效时 runner.py 的模型调用会鉴权失败并中断整批处理，因此正式跑前要确认密钥有效且额度充足；它属于敏感信息，不应写进 catalog.jsonl、entries 输出、文档条目或任何提交物中，只允许以环境变量形式注入 runner.py 进程。实际变量名【需源码】。
- **MODEL**（env var（模型名））：指定推理模型，README 示例为 deepseek-reasoner；示例值不等于默认值，须与 runner.py 实际默认值区分。该模型带思维链时输出 token 多、单条耗时长，直接影响消耗估算与整体墙钟时间；并发行为由 CONCURRENCY 控制，模型选择与并发档位需要一起压测，否则容易触发网关限流或把跑量时间拉得过长。实际变量名与默认值【需源码】。
- **CONCURRENCY**（env var（整数并发度））：runner.py 的并发度，README 示例为 16；示例值不等于默认值，须与 runner.py 实际默认值区分。并发过高容易触发 API 限流（429）与瞬时错误，过低则大规模跑量被显著拖长；建议先小并发观察错误率再逐步上调，且必须保证失败条目可单独重跑补齐，否则覆盖 100% 验收线达不到。实际变量名、默认值与重试策略【需源码】。
- **--limit**（CLI 标志位（runner.py））：runner.py 的 CLI 标志位，--limit N 限制本次处理的条目数，用于小样本试跑、成本试算与结果抽查；它只影响本次处理范围，不改变 catalog.jsonl 内容，也不替代正式的全量 validate。限量产出只能用于冒烟，不能拿去验收，否则「catalog 数 = 仓库数」与 pytest 通过率口径都会失真。是否存在、参数名与语义【需源码】。
- **--stub**（CLI 标志位（validate.py））：validate.py 的 CLI 标志位，允许在没有真实 API 产出时用桩数据做结构校验，配合 DRY_RUN 构成零成本冒烟链路；它只验结构不验语义，不能替代正式 validate。validate.py 对缺 test.code 或 schema 违规条目的行为（报错/跳过/计入失败）须以源码为准，不能静默通过。是否存在、参数名与语义【需源码】。

### 边界

【需源码】本条目未随附 gen_catalog.py/runner.py/validate.py/README.md；REPO_PATH、五个环境变量、--limit/--stub、512KB、输出文件名、扩展名过滤、skip 计数与 validate 判定机制均不得视为已核验，接入源码后须逐项替换/删除本标记。
runner.py 输出文件名/路径未在稿中定义；Example 4 以 entries.jsonl 占位，若 runner.py 实际输出名不同或依赖 cwd，须以 --help/源码为准并同步示例，否则落盘 test.code 会 KeyError/读错文件。
catalog.jsonl 由 gen_catalog.py 写在运行 cwd；未先跑 gen_catalog 时 runner.py 行为未定义，须先确认 catalog.jsonl 存在再跑 runner。
runner.py 输出文件同样依赖 cwd；从其他 cwd 调用会读错 catalog、写错输出，须统一在 kb-docs（或 runner.py 文档指定目录）执行。
--limit 只用于试跑；限量产出去做 validate/pytest 验收会使覆盖线失败，验收必须全量跑并核对 catalog 行数。
skip 行是否计入 catalog 数须以 gen_catalog.py 为准；本条目建议口径为 skip 行计入 catalog 总行数，覆盖线 = catalog 总行数 = 仓库文件数；若不计入，须改 purpose/edges 并人工补文档。
单文件 >512KB 被跳过 → 若 skip 不计入则 catalog 数 < 仓库数；大文件须拆分/人工补文档并在 catalog 标 skip。
DRY_RUN=1 不发请求 → BASE_URL/API_KEY/MODEL 配错不暴露；DRY_RUN 通过不等于正式跑通过，验收前必须去掉 DRY_RUN 实跑。
API_KEY 无效/额度耗尽或 CONCURRENCY 过高触发限流 → 批量条目失败；失败条目须可单独重跑，否则覆盖 100% 达不到。
validate.py 须在 runner.py 后跑；条目缺 test.code 或 schema 违规时 validate 的行为（报错/跳过/计入失败）须以源码为准，不能静默通过。
test.code 必须落盘为 test_<id>.py 才被 pytest 默认收集；t_<id>.py 或含路径分隔的 id 需 sanitize，且重跑 dump 前清理 tests/ 旧文件，否则通过率口径被污染。
README 示例若用 PowerShell $env: 语法，在 bash 照抄会静默不生效；本条目示例统一用 bash export，跨平台须显式标注。
128k 输入上限无出处，已删除；不得在 README/SPEC 中保留未溯源阈值。

### 示例