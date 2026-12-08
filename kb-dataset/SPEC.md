# SPEC — 合成数据集（方向 D）

## 条目 schema（最终 JSON）
`{id, title, task_type, domain, difficulty(easy/medium/hard), prompt(≥120字),
 answer(≥200字或代码), rubric:[≥3条评分点], self_check:"自检结论", dedup_key}`

## 任务类型
instruction-following / classification / qa / adversarial / code / extraction / rewriting / safety-edge

## 领域池
客服 / 金融 / 医疗 / 法律 / 教育 / 电商 / 政务 / 编程 / 写作 / 数据分析（每类再细分）

## 红线
1. prompt 场景具体，带约束条件；答案自洽可验证。
2. adversarial 类必须带攻击向量与预期防御行为。
3. dedup_key = 归一化后的核心语义指纹，validate 查重用。
