# kb-cs/gen_catalog.py

## kb-cs/gen_catalog.py

### 用途

gen_catalog.py 是知识库生成流水线的第一阶段：把 TREE 这棵三级分类树（6 大类、33 个子类、294 个主题）扁平化成 catalog.jsonl 条目清单，为后续『逐条写文档 + 配套测试』的流水线提供任务队列。每条条目含 id（前缀-三位序号，按类目前缀独立计数）、title（主题名 + 可选角度后缀）、category（顶级类/子类 路径）与 status=pending。--scale 参数支持把同一主题按历史源流、深入原理、工程实现等 7 个预设视角展开成多条，视角耗尽后自动命名为『·视角N』。输出用 ensure_ascii=False 保留中文原文，条目顺序依赖 Python 3.7+ 字典插入序保证可复现；下游消费者按行读取 JSON，把 pending 逐条升级为成稿。

### 参数

- **--scale**（int (argparse, default=1)）：可选整型参数，语义是『每个主题展开的角度倍数』：scale=k 时每个主题生成 k 条条目，第 s 条（s 从 0 起）取 ANGLES[s] 作标题后缀，s≥7 时退化为自动命名『·视角{s-6}』。脚本不校验 scale≥1，传 0 或负数会得到空文件且退出码为 0，属静默成功；传非整数（如 abc）则 argparse 以退出码 2 中止，属快速失败，两条异常路径均不写文件。
- **TREE**（dict[str, dict[str, list[str]]]）：模块级三级分类树：类目名 → 子类名 → 主题标题列表。遍历顺序即 Python 3.7+ 字典插入序，因此条目顺序与 id 编号完全确定、可复现。category 字段由 f"{cat}/{sub}" 拼出；标题中的英文数字（HTTP/2、B+树、LSM树）原样保留，不转义不翻译。测试通过 import 动态派生期望条数，TREE 增删无需改测试。
- **CAT_PREFIX**（dict[str, str]）：六大类目到 id 前缀的映射表（alg/sys/ai/th/se/app）。main 中 counters 按前缀独立计数，故 id 在同类内跨子类连续递增（如 alg-010 之后是排序的首条 alg-011），跨类重置为 sys-001 而非全局连续。键必须逐字符匹配 TREE 顶级键，否则 KeyError；前缀唯一性当前靠人工保证。

### 边界

scale=0 或负数：range 为空，产出 0 字节 catalog.jsonl、退出码 0——无告警的静默成功，依赖『文件非空』做门禁的流水线会误判通过；因汇总行 print 位于写入之后（默认运行仅输出一行汇总可证其位置），stdout 仍打印 catalog: 0 entries。
scale>7：内置角度仅 7 个，第 8 条起走兜底分支，标题变为『主题·视角1』『·视角2』…（公式为 s-len(ANGLES)+1）；ANGLES 是硬编码上限而非可配置项，扩角只能改源码。
TREE 顶级键与 CAT_PREFIX 不同步：新增类目未注册前缀时在 pfx = CAT_PREFIX[cat] 处抛 KeyError；因 open() 在全部循环之后，目录不留半成品，但报错栈不提示『去 CAT_PREFIX 注册』。
输出固定为相对路径 catalog.jsonl 且恒以 "w" 打开：每次运行截断覆盖，无 --out 参数，结果依赖 CWD；在 A 目录与 B 目录各跑一次会留下两份不一致产物。
ensure_ascii=False 只保证 JSON 序列化层不转义为 \uXXXX；落盘编码取决于 open() 是否显式传 encoding="utf-8"：若省略，Windows 下按 GBK 落盘，与读取端 UTF-8 假设直接冲突。test_output_is_utf8_readable 以严格 UTF-8 解码守卫该不变量，源码漏传 encoding 时在 Windows 转红。
依赖 Python 3.7+ 字典保序：旧解释器或 dict 顺序不确定的场景下，条目顺序（进而 id 与主题的对应关系）跨运行不可复现。
ANGLES 定义在 main() 函数内部，不可 import 复用；单元测试只能走 subprocess 调用 CLI，或先重构为模块级常量。
条目只含 {id,title,category,status} 四个键：purpose/params/edges/examples 均为待生成字段，本脚本产出的是待办清单而非成品文档。
计数器按前缀而非全局：若未来两个类目共用同一前缀，id 会跨类碰撞（alg-001 出现两次），当前靠人工保证前缀唯一。
--scale 传非整数（如 abc）：argparse type=int 以退出码 2 + usage 错误中止，stderr 含 invalid int value，不产出文件——快速失败而非静默成功，与 scale=0 的静默成功形成对照。
标题自带 ·（如某主题为 B+树·索引）时角度后缀拼接为 B+树·索引·历史源流，下游按 · 切分后缀无法区分原始分隔符与追加后缀；跨子类重名主题 id 不同但 title 相同，下游按 title 聚合时不去重，应以 id 为稳定聚合键。
slug(s, prefix, n) 为死代码：返回 f"{prefix}-{n:03d}"、参数 s 被完全忽略，main 内联了相同 f-string，模块内无任何调用点；导入并调用 slug 不影响任何输出，建议删除或启用。签名以源码为准，本条目不附行号。

### 示例