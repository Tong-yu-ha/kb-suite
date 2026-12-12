# kb-dataset/gen_catalog.py

## kb-dataset/gen_catalog.py

### 用途

gen_catalog.py 是 kb-dataset 数据合成流水线的“目录播种器”：它把 8 种任务类型（instruction-following、classification、qa、adversarial、code、extraction、rewriting、safety-edge）、10 个业务领域（客服、金融、医疗、法律、教育、电商、政务、编程、写作、数据分析）与 3 档难度（easy/medium/hard）做笛卡尔积，生成任务×领域×难度的全量网格（默认 scale=1 时实际产出 8×10×3=240 条；源码 docstring 仍写 “~300 条”，属陈旧文案，见 edges #3），再以 JSON Lines 格式逐行写入 catalog.jsonl，作为后续数据条目的占位目录（status 均为 pending）。每条记录含 ds-NNN 连续编号（n<1000 时 3 位零填充，n≥1000 自然膨胀为 4 位，见 params）、可读性标题（任务·领域·难度·子域k）、category 分区键（任务/领域）、difficulty 与 status 字段。--scale 把整套网格重复多轮并冠以“子域k”。它不产出真实数据，只生成目录骨架，是数据集构建流程的最早一环。

### 参数

- **--scale**（argparse int, default=1）：领域×任务网格的重复倍数，help 自述为“换子领域”：每重复一轮完整遍历 TASKS×DOMAINS×DIFF 一次，标题尾部追加“·子域{rep+1}”。默认 scale=1 产出 240 条；scale=0 或负数时 range() 为空，产出空产物；总条目数=240×scale，线性放大且无上界校验（--scale 10^9 会尝试构建约 2400 亿条记录，见 edges #5）。
- **TASKS**（list[str]（模块级常量））：任务类型枚举，共 8 项：instruction-following、classification、qa、adversarial、code、extraction、rewriting、safety-edge（源码锚点：常量共 8 项且内容与此一致）。与 DOMAINS、DIFF 做三重循环笛卡尔积，元素同时参与 title 第一段与 category（f"{t}/{d}"）两个派生字段的拼接，是目录分区的第一维度。
- **DOMAINS**（list[str]（模块级常量））：业务领域枚举，共 10 项中文常量：客服、金融、医疗、法律、教育、电商、政务、编程、写作、数据分析（源码锚点：常量共 10 项）。直接进入 title 第二段与 category 后缀（f"{t}/{d}"），因此 JSONL 必须以 UTF-8 写出（ensure_ascii=False）才能保持中文可读；增删任一项都会线性改变总条目数。
- **DIFF**（list[str]（模块级常量））：难度枚举，仅 3 项：easy、medium、hard（源码锚点：常量共 3 项）。作为最内层循环变量，原样写入每条记录的 difficulty 字段，不做任何映射或校验；若被改成中文，下游只接受小写英文的消费者会解析失败。
- **catalog.jsonl**（str（输出文件，固定相对路径））：产物文件名硬编码为当前工作目录下的 catalog.jsonl，以 "w" 模式打开（每次运行截断重写，源码锚点：open 不在任何 if 守卫内，故 out 为空时仍会创建 0 字节文件），encoding="utf-8"，每行一个紧凑 JSON 对象（json.dumps + "\n"）。进程若在别的 CWD 启动，文件会落在别处；同目录重复运行会静默覆盖上一次产物。
- **id（派生字段）**（str，格式 ds-{n:03d}（源码锚点：f"ds-{n:03d}" 或等价 zfill））：条目主键，n 为跨 rep 共享的单调递增计数器，从 1 起。:03d 是最小宽度零填充：n<1000 时为 ds-001..ds-999；scale≥5（≥1200 条）时自然膨胀为 ds-1000..（4 位），固定 3 位的下游解析会错位（见 edges #6 与 test_id_width_grows_past_999）。

### 边界

--scale 传 0 或负数（如 --scale -1）：range() 为空，out 为空列表，脚本正常退出并打印 "dataset spec: 0 items"。源码锚点：main() 在循环结束后无条件 open("catalog.jsonl", "w")，故磁盘留下 0 字节文件而不报错；若源码实为 `if out:` 守卫则文件不存在——本条目按无条件 open 记录，test 与示例 4 已写成两种实现皆通过的兼容断言。
--scale 传非整数字符串（如 --scale abc 或 --scale 2.0）：argparse 的 type=int 转换失败，打印 usage+error 到 stderr 并 SystemExit(2)。源码锚点：main() 顺序为 parse_args() 先于 open()，故本次运行不创建也不截断 catalog.jsonl；若实现相反（先 open 后 parse），文件会被截断为 0 字节——test_invalid_scale 已按顺序无关断言兼容两种顺序。
docstring 声称 "~300 条"，实际 8×10×3=240 条；scale=2 时为 480 条。purpose 已统一写实际 240，"~300" 标注为陈旧文案；依赖该数字做容量规划会偏差约 20%。
覆盖语义：open("catalog.jsonl", "w") 每次截断，是幂等的全量重生成器而非增量收集器。若先跑默认再跑 --scale 2，第一次的 240 条被整体替换，最终 480 而非 720（test_rerun_overwrites_not_appends 锁定该行为）。
内存与上界：--scale 无上界校验，所有条目先攒在 out 列表、循环结束后才统一写盘——--scale 10^9 会尝试构建约 2400 亿条记录直接 OOM；scale=1000 即 240,000 条全部驻留内存，且写盘中途异常（磁盘满/权限）时旧文件已被截断，产物损坏且无事务性。建议调用方自行限制 scale≤100。
id 零填充宽度：ds-{n:03d} 的 :03d 只是最小宽度，n=1000 时输出 ds-1000（4 位）。scale≥5（1200 条）即触发膨胀，固定 3 位的下游解析会错位；scale<5 时仍为 ds-001..ds-999（test_id_width_grows_past_999 覆盖 scale=5 边界）。
中文链路的隐性双保险：域名是中文，json.dumps(..., ensure_ascii=False) 与 open(..., encoding="utf-8") 缺一不可——去掉前者文件满是 \uXXXX 转义；去掉后者在 Windows 默认 GBK 控制台下可能 UnicodeEncodeError。
输出路径异常：catalog.jsonl 所在目录无写权限 → PermissionError 直接抛出；catalog.jsonl 本身是目录 → IsADirectoryError 直接抛出；两者均无捕获与友好提示（test_catalog_path_is_directory_raises 覆盖后者，PermissionError 同理未捕获）。
并发写入无保护："w" 模式无文件锁、无原子写（攒内存+统一写），多进程同时运行时后启动者截断先启动者的产物，并发下最终文件可能来自任一次运行或部分写入，无任何一致性保证。
stdout 文案契约：print(f"dataset spec: {len(out)} items")（源码锚点：文案字面）。test_default_grid 以正则包含匹配（dataset spec: 240 items）而非全文全等，避免空格/换行/变量名变体导致脆弱失败；edge 与 test 口径一致。

### 示例