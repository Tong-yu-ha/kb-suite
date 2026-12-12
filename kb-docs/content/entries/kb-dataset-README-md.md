# kb-dataset/README.md

## kb-dataset/README.md

### 用途

README.md 是 kb-dataset 合成数据集的入口说明文档，面向首次接触该目录的使用者，交代数据集构成与产出规模：8 种任务类型 × 10 个领域 × 3 档难度，配合 --scale 10 共 2400 条目录条目（条数验收线按 8×10×3×scale 派生，scale=1 则为 240）。它说明三段式生产流程：gen_catalog.py 按规模生成目录骨架；runner.py 携带 BASE_URL/API_KEY/MODEL/CONCURRENCY 环境变量调用 LLM 逐条生产（支持 DRY_RUN=1 干跑联调）；validate.py 执行每条五遍质检与 dedup 查重，末尾报告重复率。README 给出 token 消耗量级估算（2400 条 × 5 遍，输入约 4000 万 + 输出约 1200 万）与四条验收线（条数达标、validate 100% 通过、重复率 <3%、人工抽检 50 条），命令块统一为 PowerShell 语法。它还是本目录文件条目汇总生成 catalog 的源头文档；CLI 标志以 README 原文为准，桩产物识别机制 README 未定义，修订稿按干跑/正式产物分目录存放的约定执行。

### 参数

- **--scale**（int（gen_catalog.py CLI 参数））：目录生成倍率，条数 = 8 任务类型 × 10 领域 × 3 难度 × scale；README 示例 --scale 10 对应 2400 条。条数验收线按同一派生公式随 scale 更新（scale=1 → 240），token 预算（每条固定 5 遍质检）同步线性放大；README 未记载 scale 下限，调用前应自行断言 scale ≥ 1，否则空骨架在派生条数线上形式上达标（假绿）。
- **DRY_RUN**（str env（PowerShell: $env:DRY_RUN="1"））：干跑开关，=1 时 runner.py 只走完整流程骨架、不发起真实 LLM 请求，用于联调目录结构、环境变量与并发参数而不消耗 token。注意干跑产物不可直接用于正式验收；README 未定义桩产物识别机制（标记字段或独立目录均无记载，待源码确认 runner 写盘逻辑），修订约定干跑与正式产物分目录存放、正式 validate.py 只读正式目录，混用则指标失真。
- **BASE_URL / API_KEY / MODEL**（str env 三件套）：LLM 接入配置，README 示例分别为服务地址、sk- 开头的密钥与 deepseek-reasoner 模型名；任一缺失则 runner.py 在构造客户端阶段（并发提交之前）即抛清晰参数错误。三者须在调用 runner.py 前一次性全部注入；密钥只走环境变量，不得写死进脚本或提交进仓库，避免泄漏。
- **CONCURRENCY**（int env（README 示例 24））：runner.py 的并发生产度，控制同时向 LLM 发起请求的条数；README 取 24 是成本与稳定性的折中。取值过小则 2400 条 × 5 遍的总量被拉长，过大可能触发服务端限流；README 无重试/退避记载（待源码确认 runner 请求层），调整后应先 DRY_RUN=1 小并发验证再全量跑。
- **--stub**（flag（validate.py CLI 参数））：桩校验模式：validate.py 在无真实产物的环境下用桩数据走通全部校验分支，与 DRY_RUN 配套用于流水线冒烟。README 的跑法是先用 validate.py --stub 验证脚本可执行，再跑正式 validate.py 输出真实重复率，两步不可互相替代；非 --stub 模式依赖真实产物文件，产物目录缺失时直接抛文件错误。

### 边界

scale ≤ 0：README 未记载 gen_catalog.py 对 scale 的下限断言；条数验收线按派生公式 8×10×3×scale 应为 0，空骨架在条数线上形式上'达标'（假绿）但数据集无内容；调用前应自行断言 scale ≥ 1。
DRY_RUN=1 产物为桩：README 未定义桩产物识别机制（待源码确认标记字段或独立目录）；修订约定干跑与正式产物分目录存放、正式 validate.py 只读正式目录，混用时重复率等指标无意义。
BASE_URL/API_KEY/MODEL 任一缺失：runner.py 在构造客户端阶段（并发提交之前）即抛清晰参数错误，不会表现为超时；若日志呈大量超时，说明 env 已注入但 BASE_URL 不可达，属网络层故障——两类故障排查路径不同，勿混判。
重复率 ≥3%：validate.py 末尾报告越过验收线，说明 dedup 查重失效或领域/难度组合采样有偏，应回退重生成而非只删重复条。
人工抽检 50 条：脚本验收全绿但抽检准确率不达标时以抽检为准；README 四条验收线与 validate 通过是必要非充分条件。
环境语法边界：README 命令块为 PowerShell（$env:VAR="x"），照搬到 bash/sh 会因 export 语法与路径分隔符不同而失败；示例4 把该口径固化为可执行的一致性检查。
scale 放大 → token 消耗线性放大（scale=100 约 4 亿输入），README 无熔断/预算上限约定（未定义）；扩容前按 scale 重算预算并设人工熔断点，不可沿用 2400 条旧预算。
CONCURRENCY 触发服务端限流：README 无重试/退避记载（待源码确认 runner 请求层）；调大并发后应先 DRY_RUN=1 小并发验证再全量跑。
validate.py 非 --stub 模式依赖真实产物文件：产物目录缺失时直接抛文件错误，不能当作流水线入口第一步执行。

### 示例