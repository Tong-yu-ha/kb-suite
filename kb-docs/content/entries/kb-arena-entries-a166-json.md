# kb-arena/entries/a166.json

## kb-arena/entries/a166.json

### 用途

kb-arena/entries/a166.json 是知识库竞技场立场类条目的原子记录，采用 JSON 单对象落盘，顶层字段为 id、title、text、score。当前真实内容为 id=a166、title=立场166、score=50，text 为第 0 轮占位串“第166篇第0轮正文占位”的整倍重复。该文件在流水线中承担单条立场素材的持久化载体：上游写入 text，下游按 id 索引读取、评审、打分与汇总。因 text 尚未回填终稿，消费方必须先做占位检测，为 True 时跳过摘要、向量与评分；score=50 也应视为初始/占位分值而非终值。本条目不按生成物跳过：占位态是有效持久化状态，需明确 schema、字段类型与占位语义，为占位检测、终稿回填与下游跳过提供依据。validate 作为入口做 fail-fast；消费侧对缺失或类型漂移做容错。终稿回填由回填流水线在同一事务中更新 text、score、title。

### 参数

- **id**（string）：条目标识符，值为 a166，与文件名末段一致；在 kb-arena 内唯一，下游按它索引、去重、挂榜单。缺失或与其他条目重复会导致无法定位或汇总覆盖；写入侧需用锁或原子写防止并发重复。
- **title**（string）：人类可读标题“立场166”，用于展示与检索；由篇号派生，占位阶段不反映正文语义。消费方不应依赖它做内容判断；终稿回填时由回填流水线在同一事务同步更新 title，消费方只读。
- **text**（string）：正文体字符串；当前为占位内容，即“第166篇第0轮正文占位”整串重复多次，代表第 0 轮尚未回填终稿。消费前必须调用 is_placeholder 检测；空串、残片、尾随空白均按非终稿处理，不得直接摘要、向量化或评分。
- **score**（number）：竞技场评分，数值 50；语义为占位/初始分值而非评审终值。类型必须是 int 或 float 且排除 bool；缺失或类型漂移时消费侧视为未评分并跳过，validate 入口则 fail-fast。

### 边界

text 为纯占位串：终稿未回填，占位检测是所有消费逻辑的前置条件；is_placeholder 为 True 时跳过本轮摘要、向量与评分。
score 语义为占位分值：不可直接用于排名或榜单输出，需等待评审轮次完成并回填终值。
占位判定为严格整倍重复：text 必须等于 unit 的整数倍；部分重复、残片、尾随空白或换行均返回 False，除非消费方先显式归一化。
1× unit 也判 True：is_placeholder 不区分单次与数百次；文件级测试用重复次数 >1 区分真实占位文件与单次占位串。
编码约束：文件按 UTF-8 读写；title/text 含中文，Windows 默认 GBK 会解码失败。读取时用 encoding='utf-8-sig' 可同时容忍 BOM。
JSON 解析约束：文件必须是单个合法 JSON 对象；尾随逗号、注释或 BOM 处理不当会使 json.load 抛异常。
字段缺失/类型漂移：validate 只要求必备字段存在且类型正确，额外字段容忍；缺失或类型错误在入口 fail-fast，消费侧捕获后跳过。
空字段边界：text、title、id 为空串时 validate 报错；is_placeholder 对空 text 返回 False，避免空内容被误判为终稿。
score 类型漂移：bool 是 int 子类，validate 必须显式排除 bool；score=true 不得通过数值校验。
文件体量边界：text 重复多次会带来较大字符串，示例与测试用 read_text 全量读取；文件增长后应加大小守卫或流式处理，避免内存膨胀。
唯一性约束：同目录 id 不得重复；汇总阶段去重之外，写入侧也要用锁或临时文件加 os.replace 原子写，防止两进程同写 a166 互相覆盖。
占位态口径：本条目不跳过，也不使用未定义的 skip_until_final 状态；占位态写入口径与正文，消费方按 is_placeholder 跳过即可。
fail-fast 与容错分层：validate 是入口校验，失败即报错；消费模块对缺字段、类型漂移、占位内容做防御式跳过，二者职责不同。
word_count 统计口径：只计 purpose、params.detail、edges、examples.explain、counterexample.why、test.what 的中文字符与英文单词，不含代码、标点与 JSON 语法；本值 1180 为该口径下统计值。

### 示例