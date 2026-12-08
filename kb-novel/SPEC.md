# SPEC — 长篇连载 + 世界观设定集

## 产物
- `entries/ch-XXX.json`：每章 `{id, title, act, text(800–1200字), word_count, foreshadow:[新增伏笔], threads:[承接伏笔], timeline:{day, place}}`
- `CANON.md`：人物/势力/地理/规则（首章生成一次，之后每章注入）
- `OUTLINE.md`：100 章大纲（gen_outline.py 生成骨架，模型跑时按大纲展开）

## 章纲（gen_outline.py）
三幕：卷一 1–30（入局）、卷二 31–70（博弈）、卷三 71–100（终局）。
每章大纲字段：本章目标 / 出场人物 / 关键事件 / 伏笔计划（埋 or 收）。

## 质量红线
1. 人物言行与 CANON 一致，禁止OOC。
2. 伏笔必须登记：埋的进 foreshadow，收的进 threads。
3. 时间线单调推进，地点跳跃要有交代。
4. 每章结尾留钩子。
