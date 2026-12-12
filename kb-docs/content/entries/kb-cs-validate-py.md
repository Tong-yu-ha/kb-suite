# kb-cs/validate.py

## kb-cs/validate.py

### 用途

kb-cs/validate.py 是技术文档库的全量验收工具。main() 以 glob 收集 entries/*.json（字典序）并逐条反序列化，交给 check() 校验；check 以模块级 CAT（catalog.jsonl 加载的已注册 id 集合）为白名单，检查 definition≥150 字符、mechanism≥300 字符、examples≥3 且每条 detail≥80、qa≥5 且 q≥30/a≥150、cross_refs≥5 且无死链、misconceptions≥3 且每条 why≥60、word_count≥2000；缺 id 或字段缺失时以错误字符串上报而非崩溃。--stub 模式跳过 word_count 与死链校验，供草稿期快速验证结构。本条目签名与错误文案为文档稿推断值，因工作区源码缺失按规范标 skip，转正前须逐行核对源码。

### 参数

- **check::e**（dict）：check() 的形参：待校验条目字典，来自 entries/*.json 反序列化，含 id/title/category/purpose/params/edges/examples/counterexample/test/word_count/qa/cross_refs/misconceptions 等字段。check 逐字段检查长度与数量要求，问题以错误字符串累积进返回列表；字段类型异常（None/dict/str）会走 TypeError 崩溃路径而非被校验捕获。
- **check::stub**（bool）：check() 的形参：stub 模式开关。True 时跳过 word_count 长度校验与 cross_refs 死链校验，仅保留字段存在性与最小数量检查；False 时执行全量校验。main() 以 '--stub' 是否出现在 sys.argv 中来设置该实参（推断实现，若改用 argparse 则以源码为准）。
- **main::argv**（list[str]）：main() 的隐式输入（非声明形参）：sys.argv。main 据此判断 stub 模式并遍历 entries/*.json；argv 任意位置含 '--stub' 即触发 stub 模式（仅当实现为成员判断时成立）。CAT 与 entries 路径均为模块级常量/硬编码，不经形参传入；main 自身无声明形参。

### 边界

catalog.jsonl 缺失或格式错误：模块导入阶段即抛 FileNotFoundError / json.JSONDecodeError，脚本无法启动；examples 与 test 均须以'该文件存在'为前置条件
catalog.jsonl 存在但为空：CAT=∅，stub=False 时任何 cross_refs 都判死链（全量误报），stub=True 不受影响
entries/ 为空或不存在：glob 返回空列表而非报错，main 输出 '0/0 通过' 且 exit code 0，静默成功掩盖配置遗漏（见 counterexample）
条目缺 id：check 返回含 'id' 的校验错误而非 KeyError 崩溃——与 purpose 的'逐条完整性校验'口径一致
cross_refs 含未注册 id：报死链错误；缺失或不足 5 条同样报错；stub=True 跳过死链检查
word_count 缺失或为 0：stub=False 报字数不足，stub=True 跳过
examples/qa/misconceptions 为 None 或非 list（如 dict）：取值后 len() 抛 TypeError，中断整轮校验
examples 为 dict、word_count 为 str 等类型异常：len()/数值比较抛 TypeError，属未防护的崩溃路径
qa 条目缺 'q'/'a'、misconceptions 缺 'why'：键访问抛 KeyError，与'返回错误列表'的宽松口径不符
entries/*.json 本身语法错误：json.JSONDecodeError 使 main 崩溃，单个坏文件中断全量校验
'--stub' 任意位置生效仅当实现为 '--stub' in sys.argv；若 main 改用 argparse，非标准位置会报错——该行为以源码为准

### 示例