# kb-arena/entries/a162.json

## kb-arena/entries/a162.json

### 用途

kb-arena/entries/a162.json 是知识库竞技场条目目录下的单条目数据文件，顶层为一个 JSON 对象，当前实际字段为 id、title、text、score 四个键。它承载一条立场类条目：id 取 a162，title 取立场162，score 取整数 50。当前 text 字段为生成占位文本，内容重复「第162篇第0轮正文占位」，尚无实质正文；因此本条目按红线 3 判为生成物，catalog 标 skip。本文档只对单文件观察到的字段、占位检测、结构校验与加载异常展开说明，不声称存在未在本文件出现的 schema 或下游固定契约。待 text 注入成稿后，应重新生成文档并移除 skip。

### 参数

- **id**（string）：条目标识符，字符串，本文件取值为 'a162'，与文件名 a162.json 对应；在目录内应全局唯一，供跨文件引用、去重与批量索引定位；缺失或重复会导致引用断裂或条目合并。本字段为单文件观察到的实际字段，不假定全目录 schema。
- **title**（string）：条目标题，字符串，本文件为「立场162」；用于目录展示、检索索引与人工辨识；须与 id 保持稳定映射，文件重命名时若不同步更新会造成引用悬空。本字段为单文件观察到的实际字段，不假定全目录 schema。
- **text**（string）：正文内容，字符串，当前为占位文本（「第162篇第0轮正文占位」重复多次）；真实入库时应替换为成稿；加载方需按占位模式过滤，避免污染全文索引与统计；空字符串或 None 也应视为异常。规模以 len(text)//len(PLACEHOLDER) 与 len(text) 实测，不硬编码。
- **score**（number）：评分/权重，数值，本文件为整数 50；用于排序、抽样或阈值筛选；布尔值 True/False 在 Python 中是 int 子类，必须显式排除；越界值应在加载时告警而非静默通过。本字段为单文件观察到的实际字段，不假定全目录 schema。

### 边界

text 为纯占位：内容仅重复「第162篇第0轮正文占位」，信息量为 0；按红线 3 判为生成物，catalog 标 skip，成稿后重生成文档。
score 若为布尔 True/False：isinstance(x, (int,float)) 会放过，必须用 not isinstance(x, bool) 排除；否则排序/阈值筛选语义错误。
text 为空字符串或 None：占位检测返回 False，但正文质量为空；下游渲染或索引会得到空内容，应在加载时告警。
score 为 JSON null：加载后为 None，类型校验失败；下游若未捕获会对 None 做比较或排序，抛 TypeError。
文件损坏或非 UTF-8：read_text(encoding='utf-8') 抛 UnicodeDecodeError，json.loads 抛 JSONDecodeError；批量加载器需捕获并跳过或告警。
文件是单对象而非数组：单文件观察；若批量加载器假设 json.load 返回 list，会在解包时抛 TypeError。
出现未知字段：validate 对 set(entry)-KNOWN 返回告警；若下游按固定契约读取，多余字段可能被忽略或破坏解析。
id 与 title 映射一致性：文件重命名但 id 未同步、或 title 变更而 id 不变，会造成引用悬空或展示不一致；属数据完整性边界。
占位串间夹杂全角空格/零宽字符：replace+strip 会漏判；应使用 regex fullmatch 允许空白与零宽字符，避免把成稿误判为占位或反之。

### 示例