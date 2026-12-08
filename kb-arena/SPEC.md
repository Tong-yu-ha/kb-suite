# SPEC — 自博弈评审场（方向 F，组合爆炸消耗器）

## 机制
N 篇文章 × R 轮 × 每篇被 K 篇评审 → 请求数 N×K×R，输出质量随轮次上升。

## 条目 schema（每篇文章）
`{id, title, text(3000–6000字), round, critiques_received:[{from,points}], score}`

## 红线
1. 评审必须引用原文具体段落，不许空泛褒贬。
2. 每轮结束按 score 淘汰末位 10%，补写新篇保持 N。
3. 最终轮输出全场总评。
