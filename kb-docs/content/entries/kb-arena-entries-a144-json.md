# kb-arena/entries/a144.json

## kb-arena/entries/a144.json

### 用途

a144.json 是 kb-arena/entries 目录下的条目型数据文件，当前内容为占位 token「第144篇第0轮正文占位」的纯重复串，无换行、无标点、无代码块、无函数签名、无数据结构。按 SPEC 修订 R1 红线3，占位文件属于生成物子类，应标记 skip；正文实际填充且 V1–V4 全部通过后，才按完整 schema 重扫。本条目不编造 purpose/params/examples，仅以可执行核验命令固化 skip 证据链，任一核验失败即转入 full_review。

### 参数

- **placeholder_token**（string）：a144.json 全文由「第144篇第0轮正文占位」重复构成，无换行、无标点、无代码块；该 token 是跳过判定的核心证据，由 V1 核验计数≈200。
- **json_parsability**（boolean|null）：待 V3 裁决：若 JSON 可解析，text 字段应为占位 token 重复；若不可解析，则按裸文本占位处理；两种分支均维持 skip_provisional，不触发 full_review。
- **verification_commands**（array）：V1–V4 四条核验命令（grep/wc/grep/python/ls/head）构成 skip 证据链；任一 fail 转入 full_review，全部 pass 则 skip_verified。

### 边界

V1 fail: 占位 token 计数≠≈200 或行数≠1 → E1 失效，status 转 full_review
V2 fail: 命中 def/function/class/fn/interface → E2 失效，status 转 full_review
V3 fail: JSON 可解析且含非占位内容 → 转 full_review；不可解析 → 维持 skip_provisional 并更新 E3
V4 fail: 目录结构或文件头变化 → 更新 E4/E5 并重判
signal: 占位 token 计数降为 0 且 git diff 命中路径 → skip_verified → pending_full → documented
empty file: 若文件为空，按 R1 空文件子类 skip，与占位文件子类并行

### 示例