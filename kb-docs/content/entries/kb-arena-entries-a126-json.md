# kb-arena/entries/a126.json

## kb-arena/entries/a126.json

### 用途

kb-arena/entries/a126.json 是 kb-arena 数据集中的单条目 JSON 数据文件，顶层为对象，不含可执行代码，其接口即 JSON schema。文档稿断言其四键为 id/title/text/score，且 score=50、title="立场126"、text 为占位句 "第126篇第0轮正文占位。" 重复数百次；因本会话未附源码，这些取值均为待源断言，不得视为已核对签名。占位文本由脚本批量产出的特征明显，按 SPEC 红线3 建议在 catalog 标 skip；本条仅保留为 schema 模板与校验样例，不参与正文级消费。若源码回核证明真实正文已注入，应撤销 skip 并回填真实取值。word_count 按 CJK 字符 + ASCII 词（不含 code 块）计，由发布脚本计算。

### 参数

- **id**（string）：条目唯一标识，文档稿断言值为 "a126"，待源核。命名约定字母前缀+数字编号；目录内唯一，作为与竞技场结果表 Join 的主键，重复会导致合并歧义/笛卡尔积。
- **title**（string）：人类可读标题，文档稿断言值为 "立场126"，待源核。仅用于展示与日志，不参与关联；与 id 编号仅靠约定同步，脱节会造成展示层与主键不一致的排查困难。
- **text**（string）：正文内容，文档稿断言为占位句 "第126篇第0轮正文占位。" 重复数百次，待源核。真实注入前无语义；不得按长度/词频统计；null/空串需显式处理。
- **score**（integer）：竞技场评分，文档稿断言值为 50，待源核。JSON 数值无 int/float 之分，Python 解析 50.0 为 float、true 为 bool；校验须用 type(x) is int 拒绝浮点/布尔。约定 0–100，越界视为写入侧违约。

### 边界

源码回核状态：文档稿所有具体取值（id/title/text/score、重复次数、四键集合）均为待源断言；源码到位前不得作为签名定稿。
skip 判定：占位句重复数百次符合批量生成物特征，按红线3 catalog 应标 skip；若源码证明真实正文注入则撤销 skip。
占位检测：text 以 UNIT 开头且 count(UNIT)>=200 判 stub；真实正文若偶然包含该句会误报为 stub，空串会漏报为 real。
BOM：带 UTF-8 BOM 时 json.load(open(..., encoding='utf-8')) 抛 JSONDecodeError，须用 utf-8-sig 读取。
score 整数口径：JSON 50.0 解析为 float、true 解析为 bool；isinstance(True,int) 为 True 但 type(True) is int 为 False，校验须用 type identity。
重复键：JSON 同名键后者覆盖前者，set(entry) 无法发现；须 object_pairs_hook 断言键唯一。
字段缺失：缺 score/id/title/text 时 json.load 成功但取值 KeyError；类型错误（str 与 int 比较）才 TypeError/错序，两者分开表述。
score 越界：101/-1 不在 0–100，消费者应显式拒绝/告警，不得静默 clamp。
text null/空串：null 会在 startswith/count 处 AttributeError；空串过不了 startswith，会被占位检测误判 real。
编码：UTF-8 文件用 GBK 打开可能 UnicodeDecodeError，也可能静默乱码（GBK 覆盖常用汉字），须显式 encoding。
超长单行：text 无换行且体积大，行长度/体积受限的解析器可能截断；截断会破坏占位句判定。
title/id 映射："立场126" 对应 "a126" 仅靠约定，一侧变更不同步会错位。

### 示例