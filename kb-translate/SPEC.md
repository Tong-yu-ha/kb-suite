# SPEC — 全语料双向翻译（方向 E）

## 条目 schema
`{id, title(源文件名), direction(zh2en|en2zh), source(原文全文), translation(≥源文字数90%),
 back_check(回译差异说明≥200字), glossary:[{term,source,target}≥10], word_count}`

## 流程（每文件两方向 × 三遍）
1. 翻译（输出≈源长）
2. 回译比对：译回原语言，标注语义漂移点
3. 术语表 + 修订：术语统一、漂移点修正，输出最终译文

## 红线
1. 术语表强制：人名/机构/技术词不漂移。
2. 回译差异只标真实漂移，不标风格差异。
3. 源文件 >200k 字符按段切分多条 catalog 条目。
