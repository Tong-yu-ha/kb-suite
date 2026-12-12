# tools/skip_detector.py

## tools/skip_detector.py

### 用途

tools/skip_detector.py 用于统一判定 kb-arena/entries 下 JSON 条目是否应跳过文档化。它读取 JSON 文本字段，识别 null、非字符串、空文本、缺失字段、损坏 JSON、BOM、重复占位文本和真实代码签名等边界，并通过 decide_skip 返回结构化 SkipDecision。CLI 支持 --placeholder 参数化已知占位单元和 --json 输出机器可读结果，避免示例与批量扫描各自维护启发式。

### 参数

- **path**（Path）：decide_skip 与 load_json 的输入路径；必须指向可读 JSON 文件。读取统一使用 utf-8-sig，兼容 BOM；路径不存在、权限不足或编码错误会被 decide_skip 捕获并归为 unreadable:<异常类型>。
- **known_placeholder**（Optional[str]）：可选已知占位单元字符串。提供时 is_placeholder_text 只接受 text 由该单元完整重复构成，且长度必须能被单元长度整除；不提供时回退到 is_repeated_text 的通用周期检测。传入非字符串或空串时该参数被忽略并返回 False。
- **min_repeat**（int）：is_repeated_text 的最小重复次数，默认 2。只有当最小重复周期小于文本长度且重复次数不少于该值时才判定为重复文本；非重复文本返回 len(text) 作为周期，因此不会误判。
- **text**（object）：待判定字段，可为任意 JSON 值。decide_skip 先检查缺失、null、非字符串和空字符串，再调用 is_placeholder_text；只有非空字符串才进入占位或代码签名判定。

### 边界

load_json 使用 utf-8-sig；带 BOM 的 JSON 可读，普通 utf-8 也可读。
JSONDecodeError、OSError、UnicodeDecodeError、ValueError 会被 decide_skip 捕获，并返回 unreadable:<异常类型>。
顶层 JSON 不是 object 时 load_json 抛 ValueError，decide_skip 将其归为 unreadable:ValueError。
text 缺失返回 missing_text；text 为 None 返回 null_text；非字符串返回 non_string_text；空字符串返回 empty_text。
is_placeholder_text 对 None、空字符串、数字等非字符串输入返回 False；known_placeholder 非字符串或空串时不会启用精确匹配。
文本包含 'def ' 或 'class ' 时 decide_skip 返回 has_code_signatures=False，即不 skip，视为有真实代码签名。
minimal_period 对非重复文本返回 len(text)，is_repeated_text 因此返回 False，不会把正常正文误判为占位。

### 示例