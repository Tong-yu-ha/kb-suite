# .

## .

### 用途

对当前工作目录执行全量扫描（pwd 确认根路径，ls -la 查看顶层结构，find -maxdepth 4 匹配 *.json / *.md / *.py），用于生成本代码库的全量文档化 catalog。扫描未发现任何非空、非生成物的源码文件，因此不产出文件级条目，全部目标按红线3登记为 skip。本条目作为目录级 catalog 汇总，记录扫描范围、匹配规则与跳过策略：过滤—文档化—测试生成三段管线在无源码时不编造签名与示例，待真实源码到位后可复用同一流程补齐文件级条目与目录级 README。

### 参数

- **scan_root**（string）：扫描根目录，默认 '.' 即当前工作目录，先用 pwd 取得绝对路径再执行 find；所有条目的 title（文件路径）均以此为基准，保证 catalog 路径可复现、可移植。
- **maxdepth**（int）：find 的 -maxdepth 4 限制递归深度，避免扫进 node_modules、.git、vendor 等深层依赖与元数据目录，同时保证常规源码目录（src、lib、tests）不被遗漏。
- **patterns**（string[]）：文件名 glob 集合 ['*.json','*.md','*.py']，覆盖配置、说明文档与脚本三类可文档化目标；匹配由 find -name 原生实现，大小写敏感且支持括号分组多模式或匹配。
- **skip_rule**（string）：红线3规则：空文件（0字节）与生成物（lock 文件、构建产物、机器生成的代码）跳过逐条文档化，仅在 catalog 登记 skip 状态与具体原因，不产出 purpose/params/examples。

### 边界

扫描结果为空（无任何匹配文件）：catalog 输出空列表，不抛异常、不产出文件级条目。
文件为空（0字节）：标记 skip 且 reason='empty_file'，不读取内容、不生成文档与配套测试。
文件为生成物（如 package-lock.json、minified 产物）：标记 skip 且 reason='generated'，防止把机器输出当源码文档化。
maxdepth 设置过小导致漏扫：结果不完整且无报错，需人工核对目录结构后调大深度重跑并 diff 两次结果。
遇到权限不足的文件：登记 skip 且 reason='permission_denied'，不中断其余文件的扫描与文档化。
同一文件命中多个 pattern：按 find 输出顺序的首个命中 pattern 归类，避免重复条目与重复测试。

### 示例