# kb-arena/entries/a128.json

## kb-arena/entries/a128.json

### 用途

skip：kb-arena/entries/a128.json 经全量扫描判定为占位生成物，不产出正文文档。text 字段仅由占位串『第128篇第0轮正文占位』重复构成，未发现 def/class/import/export/function 等可执行结构；顶层键仅含 id、score、text，其中 id/score 为元数据，text 为占位正文。占位检测正则为 (第128篇第0轮正文占位\n?)+，扫描范围为全文件非采样；证据复现命令见 examples，精确计数与哈希由 test 输出，不使用约数。本条目不编造函数签名；若后续源码补齐真实正文，应撤销 skip 并按正常条目重新产出。

### 参数

- **id**（string）：条目标识符，用于目录内唯一索引；本字段不参与占位正文判定，仅作为 JSON 顶层元数据存在。
- **score**（number）：元数据评分字段，源稿记录为 50；仅用于排序或筛选，不代表代码质量，也不作为正文存在性的证据。
- **text**（string）：正文字段，经全量扫描仅由占位串『第128篇第0轮正文占位』重复构成，未发现可执行结构；这是 skip 判定的直接依据。

### 边界

若 text 字段含 def/class/import/export/function 等结构，skip 撤销并按正常条目产出。
若 text 字段存在非空且非占位串的内容，skip 撤销，需重新评估正文存在性。
若顶层键超出 {id,score,text} 且含业务字段，应补充字段说明或撤销 skip。
若占位串计数与正则 fullmatch 不一致，应以精确计数复核，不用约数。
若文件为空或不可解析，按空文件分支处理，不引用生成物分支。
后续源码补齐真实正文后，应重新触发文档化流程并删除本 skip 判定。

### 示例