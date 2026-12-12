# tools/probe_skip.py

## tools/probe_skip.py

### 用途

tools/probe_skip.py 是占位文件判定工具，用于在代码库全量文档化流程中决定某个文件是否可以按生成物跳过。它读取目标文件文本，过滤空行后统计匹配 ^第\d+篇第\d+轮正文占位$ 的行数，同时用正则统计 import/from 与 def/class 定义出现次数，并尝试 JSON 解析。把这些证据汇总成 is_pure_placeholder 与 has_mixed_content 两个布尔字段，供 build_skip_entry.py 决定是否写入 skip catalog。该脚本不修改文件，只做只读探测，因此可重复执行且证据可复现。

### 参数

- **path**（str）：目标文件路径字符串；probe 用 pathlib.Path(path).read_text(encoding='utf-8') 读取全文，路径不存在时抛出 FileNotFoundError，因此调用方需先确认文件存在或捕获异常。
- **raw**（str）：文件完整文本，不做任何截断；用于 json.loads、正则 findall 和 len(raw) 字符计数，是 word_count 与 JSON 合法性判断的唯一来源。
- **lines**（list[str]）：raw.splitlines() 后 strip 并过滤空行得到的非空行列表；占位行统计和 placeholder_ratio 的分母都基于它，空文件时分母为 0。
- **placeholder_lines**（int）：逐行匹配 PLACEHOLDER_LINE_RE 的非空行数量；若它等于 lines 长度且 import/class 计数为 0，才判定为纯占位。
- **import_count**（int）：IMPORT_RE 在 raw 上 findall 的次数；任何 import/from 语句都会使 is_pure_placeholder 为 False，用于排除含真实依赖的文件。
- **def_class_count**（int）：DEF_CLASS_RE 在 raw 上 findall 的次数；任何 def/class 定义都会使 is_pure_placeholder 为 False，用于排除含真实代码的文件。
- **json_error**（str | None）：json.loads 失败时保存异常字符串，成功时为 None；它只记录 JSON 合法性，不影响占位判定，便于 catalog 展示证据。

### 边界

空文件：lines 为空，is_pure_placeholder 因 bool(lines) 为 False 而返回 False，placeholder_ratio 返回 0.0。
文件不存在：pathlib.Path.read_text 抛 FileNotFoundError，probe 不捕获，调用方需处理。
纯占位文件：所有非空行匹配占位正则且 import/class 计数为 0，is_pure_placeholder 为 True。
混合内容：存在真实 import/from 或 def/class，或占位行数小于非空行数，is_pure_placeholder 为 False 且 has_mixed_content 为 True。
非法 JSON：json_error 保存解析错误信息，但 probe 仍返回计数结果，不中断。
占位行带缩进或前后空白：strip 后匹配正则，避免因缩进误判。
CLI 参数数量错误：sys.argv 长度不是 2 时 SystemExit，提示 usage。

### 示例