# SPEC — 代码库全量文档化

## 条目 schema（最终 JSON）
`{id, title(文件路径), category(目录), purpose(≥200字), params:[{name,type,detail(≥60字)}≥3],
 edges(≥5条边界/异常), examples:[{code,explain(≥40字)}≥3], counterexample:{code,why(≥80字)},
 test:{code,what(≥40字)}, word_count}`

## 流程
按文件 → 关键函数展开；每个文件一条文档 + 一条配套测试。
目录级 README 由文件条目汇总生成（可选第二遍）。

## 红线
1. 代码必须贴合真实签名（从源码读，不许编）。
2. examples 可直接跑；test 用 pytest 风格。
3. 空文件/生成物跳过，在 catalog 标 skip。
