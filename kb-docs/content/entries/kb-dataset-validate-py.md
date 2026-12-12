# kb-dataset/validate.py

## kb-dataset/validate.py

### 用途

本条目为 kb-dataset/validate.py 的验收文档；因消息未附真实源码，以下签名/输出格式按文档稿修订并标记为待源码验证。脚本对 entries/*.json 做 schema 校验与查重：prompt 长度≥120、answer 长度≥200 或以 ``` 开头豁免、rubric 条数≥3、dedup_key 存在；norm() 对 prompt+title 归一化去重。CLI 有 --stub 占位标志。示例/测试通过复制 validate.py 到临时目录并以 sys.executable 运行，避免 cwd 依赖；断言只依赖 OK/FAIL 与 id 等弱格式，不臆造精确 print。

### 参数

- **s**（str | None）：norm() 的输入字符串，可为 None；源码未附，签名待验证。文档稿描述内部 (s or '') 兜底、转小写、re.sub 去除非 \w、截断至 120，用于生成去重比较基准。
- **--stub**（flag (store_true)）：argparse 的 store_true 命令行开关；文档稿称解析后赋值给 a 但未参与校验，属占位参数。是否真实存在及是否影响逻辑待源码确认。
- **entries_glob**（str (effective)）：main 使用的 glob 模式 'entries/*.json'，sorted 后逐个 json.load；不递归子目录。这是 effective parameter，不是函数形参，用于界定输入文件集合。
- **validation_thresholds**（dict (effective)）：校验阈值：prompt≥120、answer≥200 或以 ``` 开头豁免、rubric 条数≥3、dedup_key 需存在；为 effective constants，非函数形参，实际字面量待源码确认。

### 边界

entries/ 目录不存在或无 .json 文件时，glob 返回空列表，n=0，dup/max(n,1) 分母被 max 保护为 1，输出 0/0 通过、重复率 0.0%，不会抛 ZeroDivisionError。
JSON 文件格式非法（语法错误）时 json.load 直接抛异常，脚本无 try/except 包裹，会以 traceback 中断，不会输出部分结果。
条目缺少 'id' 字段时，FAIL 分支的 print(f"FAIL {e['id']}") 会抛 KeyError，因为 e['id'] 未用 .get() 兜底。
answer 字段以 ``` 开头时，长度校验被豁免，即使 answer 不足 200 字符也算通过，这是对代码块类答案的宽松策略。
rubric 字段为 null 时，e.get('rubric') or [] 兜底为空列表，len([])=0 < 3 触发 rubric<3 错误，不会抛 TypeError。
norm() 截断至 120 字符后，两个不同 prompt 若前 120 个单词字符完全相同会被判为重复，存在截断碰撞的假阳性风险。
--stub 标志被解析但从未使用，传入 --stub 与否对输出完全无影响，容易误导使用者以为启用了简化模式。
answer 为 null 时，e['answer'].startswith('```') 会抛 AttributeError；文档稿未覆盖该边界，需源码确认取值方式。
prompt/title/dedup_key 缺失时可能触发 KeyError；dedup_key 存在但为空串时是否判失败取决于源码是否用真值判断，需确认。
JSON 顶层为数组/字符串等非 dict 时，e['id'] 会抛 TypeError；文档稿未覆盖该边界。
rubric 为字符串时 len() 会按字符数误判，3 字符字符串可能蒙混过关；类型混淆未覆盖，需源码确认是否应校验 list。
glob 'entries/*.json' 默认不递归子目录，子目录中的条目不会被校验；文档稿未说明该边界。
重复率统计口径未定义：dup 是重复键数还是超出的条数？title 参与 norm 拼接后碰撞面扩大，文档稿未充分说明。
norm 截断至 120 字符后，prompt+title 拼接可能让两个不同条目因前缀相同被判重复；title 参与比较会扩大碰撞面。

### 示例