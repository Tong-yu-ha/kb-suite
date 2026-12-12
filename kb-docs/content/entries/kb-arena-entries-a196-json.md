# kb-arena/entries/a196.json

## kb-arena/entries/a196.json

### 用途

kb-arena/entries/a196.json 是知识库竞技场条目库中的单条数据文件，顶层为 JSON 对象，固定消费 id、title、text、score 四个字段：id 为唯一主键，title 为人类可读标题，text 为正文，score 为数值质量分。当前 text 为占位语机械重复（真实次数与字数以源码为准；按示例单元约 13 字、201 次估算约 2600 字，不能同时声称逾万字）。文档化目的：固定真实结构、给出占位检测与消费前置校验、配套可运行读取/校验示例与 pytest 测试，并覆盖非法 JSON、BOM、空正文、score 类型与 bool 防御等边界；后续替换为真实正文时结构兼容、校验可复用。

### 参数

- **id**（string）：条目唯一标识，值为「a196」，由 kb-arena 写入时分配，全库唯一；检索、索引与去重均以该字段为主键，缺失或重复都会破坏条目表的唯一性约束。
- **title**（string）：人类可读标题，值为「立场196」，用于展示与日志；注意 title 与 id 无强绑定（a196 ↔ 立场196 仅为人工约定），只改展示名时不应改动 id。
- **text**（string）：正文内容，当前为占位语机械重复（真实次数与字数以源码为准；示例单元约 13 字、201 次约 2600 字，不能同时声称逾万字）；消费前必须先做占位检测与空正文拦截，否则重复文本会让占位条目相似度虚高，污染排序。
- **score**（number）：数值型评分，当前为整数 50，语义为条目在竞技场中的质量分（推测 0–100 量纲）；类型必须是数字而非字符串，且需排除 bool（bool 是 int 子类），排序与归一化前先做 isinstance 与 not isinstance(bool) 断言。

### 边界

占位正文：text 为同一句机械重复，未过滤直接参与 embedding/相似度会把占位条目判为近似等价，污染排序结果。
score 类型边界：字段为数字 50；若上游序列化误写成字符串 "50"，entry["score"] + 1 抛 TypeError；若写成 bool True，isinstance(True,(int,float)) 也为 True，必须显式 not isinstance(score,bool)。
id 唯一性边界：同目录下若出现第二个 id="a196" 的条目，索引构建会去重覆盖或报错；写入方应保证 id 与文件名一致（a196.json ↔ a196）。
字段缺失边界：文件若被裁剪为 {} 或缺 text 字段，json.load 成功但取值时 KeyError；消费方须用 schema 校验后再取值。
编码边界：title/text 均为中文，须以 UTF-8 读取；带 BOM 的文件用 utf-8-sig 读取，系统默认编码（如 Windows GBK）会 UnicodeDecodeError 或乱码。
长度边界：text 为超长重复串，text*2 只产生线性 2 倍内存，真正风险是循环拼接或 text*large 造成 O(n) 膨胀；处理时应惰性判断占位而非整体复制拼接。
非法 JSON 边界：文件若被截断或含非法 JSON，json.loads 抛 JSONDecodeError；消费方应捕获并标记 skip，而非让异常穿透到排序管线。
顶层类型边界：若 JSON 根为数组或字符串而非对象，entry["id"] 抛 TypeError；必须先 isinstance(entry, dict) 再取字段。
空正文边界：is_placeholder("") 与纯空白均返回 False，会漏过占位检测进入语料池；消费方须另行用 text.strip() 拒绝空正文。
阈值语义边界：min_repeats=50 是保守启发式（占位文档通常数百次重复）；49 次会假阴性，真实正文若含 ≥50 重复句会假阳性，应结合占位语白名单或人工复核。
catalog 策略边界：按红线 3，纯占位条目可标 skip；本条目 text 全部为占位语，catalog 标 skip 不进语料池，文档中的 is_placeholder 与测试保留复用。

### 示例