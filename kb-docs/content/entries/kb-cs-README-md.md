# kb-cs/README.md

## kb-cs/README.md

### 用途

kb-cs 是计算机科学百科条目批量生成流水线，README 是项目入口说明文档，交代目录结构、跑法顺序、消耗估算和验收标准。典型流程是：先运行 gen_catalog.py 把主题展开为 catalog，再运行 runner.py 消费 catalog 生成 entries/<id>.json，最后用 validate.py 做 schema、死链、字数等自动校验；事实抽检作为独立人工/CI 抽检步骤。README 的核心价值是让团队成员用可配置的并发度、模型和单次 token 上限，在可控成本内产出符合 schema 约束的条目，并通过自动校验和抽检保证交付质量。本条目基于 README 文本生成，源码未提供；文中命令统一从仓库根目录执行，runner.py 假定与 gen_catalog.py、validate.py 同在 kb-cs/，示例统一使用 bash/POSIX shell，未源码验证项以 --help 和源码为准。

### 参数

- **--scale**（int）：README 声明 gen_catalog.py 的命令行参数，控制每个主题展开为多少条目录项，默认 6，即 294 主题 × 6 = 1764 条。调大则 token 消耗线性增长，调小则覆盖更稀疏。必须在 gen_catalog.py 阶段指定，runner.py 不接受此参数。源码未核对，实际默认值以 gen_catalog.py --help 为准。
- **--limit**（int）：README 声明 runner.py 的命令行参数，限制本次运行处理的条目数量，用于小规模试跑或调试。设为 5 时只处理前 5 条，配合 DRY_RUN=1 可在不消耗 API 配额的情况下验证流程连通性。正式全量跑时省略此参数。源码未核对，实际是否支持及默认值以 runner.py --help 为准。
- **--stub**（flag）：README 声明 validate.py 的命令行标志，启用桩校验模式。仅检查 schema 结构和字段类型，不检查内容质量，如字数下限、事实准确性。适合在 DRY_RUN 阶段快速验证条目格式是否合规，避免全量跑完后才发现结构错误。源码未核对，实际行为以 validate.py --help 和源码为准。
- **DRY_RUN**（env var）：README 声明环境变量，设为 1 时 runner.py 跳过实际 API 调用，仅打印将要发送的请求摘要。用于验证 gen_catalog.py 产物格式、runner.py 参数解析和 validate.py --stub 流程是否通畅，不消耗 token。源码未核对，实际变量名和读取逻辑以 runner.py --help 和源码为准。
- **BASE_URL**（env var）：README 声明环境变量，指定 LLM API 的基础 URL，如 https://api.deepseek.com。runner.py 拼接 BASE_URL、API_KEY、MODEL 构成完整请求端点。未设置时 runner.py 可能回退到本地 stub 或报错退出。源码未核对，实际拼接方式以 runner.py 源码为准。
- **API_KEY**（env var）：README 声明环境变量，LLM API 的认证密钥，如 sk-...。runner.py 在每个 HTTP 请求的 Authorization 头中携带此值。密钥不应写入代码仓库，仅通过环境变量注入；CI/CD 中建议使用 secrets 管理工具注入。源码未核对，实际 header 名以 runner.py 源码为准。
- **MODEL**（env var）：README 声明环境变量，指定 LLM 模型名称，如 deepseek-reasoner。runner.py 在请求体中设置 model 字段。reasoning 档模型的 completion token 消耗会显著高于普通档，需在 MAX_TOKENS 和预算中额外考虑。源码未核对，实际字段名以 runner.py 源码为准。
- **CONCURRENCY**（env var）：README 声明环境变量，控制 runner.py 的并发请求数，如 16。受 RPM/TPM 限制，调高可能触发 429 限流，调低则吞吐不足。建议从低值起步逐步上调，观察 API 响应延迟和错误率后确定最优值。源码未核对，实际变量名和默认值以 runner.py --help 为准。
- **MAX_TOKENS**（env var）：README 声明环境变量，限制单次 LLM 调用的最大 completion token 数。调高可容纳更长的修订稿输出，但单次成本上升；调低可能导致五遍流程中的修订稿被截断，validate.py 字数检查失败。具体默认值和字数阈值源码未核对，需与 validate.py 实现匹配。

### 边界

若 gen_catalog.py 未运行或 catalog 为空，runner.py 会因找不到条目列表而直接退出，不报错也不生成任何 entries/*.json
若 BASE_URL 或 API_KEY 未设置，runner.py 的 HTTP 请求会因缺少认证端点而失败，且错误信息可能不明确指向环境变量缺失
若 CONCURRENCY 超过 API 提供商的 RPM/TPM 限制，大量请求会返回 429；runner.py 若无重试逻辑则这些条目会永久缺失，需手动重跑
若 gen_catalog.py 以不同 --scale 重复运行，旧 entries/ 残留可能导致条目数与 catalog 不匹配，即 scale 漂移
若 runner.py 中途崩溃或被 kill，可能产生半写截断的 JSON；无原子写或断点续跑机制时 validate.py 会解析失败
若 validate.py 的死链检查依赖外网，离线 CI 或内网环境会误判失败；需在 CI 中提供离线 fixture 或跳过策略
若事实抽检机制未单独落点，README 宣称的事实错误率 <5% 无法自动验证；需明确抽检对象、判定方式和执行者
若 Windows 下 entries/*.json 带 BOM 或编码不一致，validate.py 的 JSON 解析可能失败；需在 README 中说明编码要求
若 --limit 取前 N 条依赖 catalog 顺序稳定性，catalog 未排序或不可复现时，试跑结果不可复现
若 MAX_TOKENS 设置过低，修订稿可能被截断，validate.py 的字数下限检查会失败，且无法通过重试修复
若 validate.py 发现 schema 违规但未加 --stub，程序以非零退出码终止，CI 流水线会标记失败；若加 --stub 则只警告不阻断，可能让格式错误条目混入产物
若 entries/ 目录下已存在同名 <id>.json，runner.py 可能覆盖旧文件而无版本控制，需在 CI 中加 git diff 检查防止意外覆盖

### 示例