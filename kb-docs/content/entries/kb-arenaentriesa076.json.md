# kb-arena/entries/a076.json

## kb-arena/entries/a076.json

### 用途

本条目是知识库 arena 中第76篇第0轮的占位登记文件。因本轮未提供 kb-arena/entries/a076.json 的实际字节内容，文档化流程不为其编造函数、参数或示例，而是在审计锚点（sha256、字段清单、text 统计、代码结构命中）返回后，依据真实内容决定 skip/partial/full 分支：审计输出满足 expected_if_placeholder（keys 仅 id/title/text/score、唯一句数为 1 且等于占位串、code_structure_hits==0）时机械改为 skip 并登记 catalog；否则转 partial/full，补齐标准 schema 正文。审计命令输出前 status=pending_audit，不产出可能违反红线1/2 的正文。该设计把『占位重复文本』从『空文件/生成物』的模糊地带收敛为可机器判定的条件，避免目测断言和证据类型错配：既不让 skip 结论停留在不可审计的自述，也不以 score=50 或目测重复作为 skip 依据。

### 参数

- **audit.sha256**（string|null）：文件字节的 sha256 十六进制摘要；作为审计锚点，可唯一标识本轮文档化所依据的字节内容，防止后续修订偷换文件或用旧结论覆盖新内容；null 表示尚未运行 sha256sum 命令，审计完成前必须保持 null。
- **audit.keys**（array|null）：JSON 顶层键清单；用于验证稿中『仅 id/title/text/score 四字段』是否属实，并暴露未声明字段；若出现额外字段，需逐字段审计其是否携带真实配置、代码或语义，不能仅凭 score 元数据推断内容状态。
- **audit.text_stats**（object|null）：text 字段的机器统计对象，包含总句数、唯一句数、全为占位句布尔值；把『重复数百次』从目测断言变成可复跑数字；null 表示尚未运行统计脚本，审计完成前不得据此 skip。
- **audit.code_structure_hits**（integer|null）：text 中 def/class/import/代码块标记的命中数；用于判定是否藏有真实函数签名或依赖声明；若非 0，红线1 要求从真实签名展开文档，skip 即构成漏签违规；null 表示尚未运行 grep。
- **audit.verdict**（string）：审计结论枚举：pending/skip/partial/full；pending 表示审计未完成，skip 表示纯占位生成物，partial 表示混有真实内容需补文档，full 表示存在可文档化代码需按标准 schema 展开。

### 边界

闭环口径：审计命令输出前 status=pending_audit；输出满足 expected_if_placeholder 则机械改为 skip 并写入 catalog；不满足则转 partial/full 并补标准 schema 正文。
若 audit.text_stats.unique_sentences>1 或唯一句不等于占位串，则不得 skip；需按 partial/full 分支补 purpose/params/examples/test。
若 audit.keys 含 id/title/text/score 之外字段，则该字段可能携带真实配置或代码；需逐字段审计，不得仅凭 score=50 判未填充。
若 audit.code_structure_hits>0，则 text 含 def/class/import/代码块，红线1 要求从真实签名展开文档，本稿 skip 即构成漏签违规。
若 score!=50 或 score 语义未知，score 不得作为内容证据；仅可作为元数据参考，不影响 skip 判定。
若文件为空对象或 text 为空串，按严格空文件 skip，但需记录 wc -l==0 与 keys 输出。
若文件为生成物但 text 去重后有语义增量（如模板变量、配置键），不得 skip；需按生成物判据复核语义增量。
若审计命令不可执行（路径缺失/权限不足），status 保持 pending_audit 并上报环境阻塞，不得凭目测 skip。
若后续正文被真实内容填充，唯一占位句归零且 code_structure_hits>0 或 keys 新增结构化字段，触发 resume。

### 示例