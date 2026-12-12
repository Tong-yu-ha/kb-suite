# kb-suite — AI 消耗型内容工厂（六件套）

六个「有意思且真消耗 token」的项目，每个目录自带 `runner.py`（五遍流水线：起草→评审→核查→修订→终审）。
跑满 ≈ **6.5 亿输入 + 1.2 亿输出 token**；加并发与重试上浮 20–30% → 十亿级。

| 项目 | 内容 | 规模旋钮 | 输入 | 输出 |
|---|---|---|---|---|
| [kb-cs 百科](kb-cs/content/index.md) | 计算机科学百科 | `--scale 6` → 1764 条 × 5 遍 | ~1.0 亿 | ~3500 万 |
| [kb-novel 小说](kb-novel/content/index.md) | 长篇连载 + 连续性核查 | `--books 5` → 500 章 | ~1.5 亿 | ~900 万 |
| [kb-docs 文档](kb-docs/content/index.md) | 代码库全量文档化 | 扫仓库（>512KB 跳过） | ~2.0 亿 | ~800 万 |
| [kb-dataset 数据集](kb-dataset/content/index.md) | 合成数据集 | `--scale 10` → 2400 条 | ~5000 万 | ~1500 万 |
| [kb-translate 译文](kb-translate/content/index.md) | 全语料双向翻译 | 语料目录（>180k 字符按段切） | ~6000 万 | ~3000 万 |
| [kb-arena 评审场](kb-arena/README.md) | 自博弈评审场 | N=200×K=5×R=10 → 1.2 万次请求 | ~8000 万 | ~3000 万 |




## 直接阅读（README 首页节选）


### 计算机科学百科（159 条）

[159 条全量 → 直接打开](kb-cs/content/index.md)

```
**算法五要素**

「算法五要素」指一个合格的算法必须同时满足的五个基本性质：输入、输出、确定性、可行性与有穷性。其中，输入指算法在开始运算之前需要接收的数据或初始条件；输出指算法结束后得到的结果，没有输出的算法毫无意义；确定性要求算法的每一步骤都有明确、无歧义的定义，不同的人按照同一份描述执行，应当走出完全相同的步骤；可行性（有的教材称「能行性」或「有效性」）指算法中的每一步原则上都能被足够基本的操作（哪怕纸笔计算）在有限时间内实际完成，现实中无法执行的操作不算算法步骤；有穷性则要求算法在有限步骤内结束，不能陷入无限循环。五个要素共同划定了「算法」与普通「操作步骤描述」之间的边界：缺少其中任何一条，一个程序或流程描述就只是泛泛的步骤说明，而不能称为严格意义上的算法。这是算法导论类经典教材中对算法定义的通行归纳，不同学者在表述上略有差异，但核心内容一致。
```

### 长篇连载小说（150 条）

[150 条全量 → 直接打开](kb-novel/content/index.md)

```
**第1部·第87章 新的黎明**

黎明城的议事厅已经塌了一半。

残柱上挂着守序者的徽记，被火光映得忽明忽暗。林昭站在城墙缺口处，看着远方裂隙的幽蓝光芒——三十天来，那道光又推进了三百里。黎明城从堡垒变成了孤岛，而孤岛正在沉没。

“你确定要这么做？”苏晚从废墟阴影中走出来，法袍下摆的血迹已经干成暗褐色。三天前的突围战，她烧掉了自己一半术法储备来掩护平民撤离。

林昭没有回头。“黎明之钥匙在我体内已经七十二小时了。”他缓缓抬起手，掌心浮着一枚琥珀色光核，嵌在经脉的投影里，像一颗正在发芽的种子，“钥匙跟了我两个半月，三天前才真正融进血脉。从那一刻起，它就在改写我的灵脉走向。”

“改写之后呢？”苏晚问。

“守序者古籍第七十三页写得很清楚——当钥匙与宿主血脉完全融合，就能重铸裂隙的边界。”

“重铸边界，”赵铁把豁了口的战斧往碎石上一顿，“是让裂隙消失？还是把虚境生物永远封死？”

“两者皆是。”

“代价呢？”

林昭终于转过身，看着这两个从第一天就跟着他的人，
```

### 代码文档化（119 条）

[119 条全量 → 直接打开](kb-docs/content/index.md)

```
**kb-arena/arena.py**

arena.py 是 kb-arena 包的核心协调模块，提供 Arena 类来注册待测函数、批量执行任务、收集结果并生成可读报告。它把“注册 → 运行 → 报告 → 持久化”的流程封装成统一接口，方便在知识库问答、检索增强生成或任意可调用对象评测中复用。构造时支持固定随机种子、超时和并发数，保证评测可复现；register 方法按名称登记一个可调用对象；run 方法接受可迭代任务并返回以注册名为键的映射；report 方法把统计结果格式化成文本；save 方法把报告写入指定路径。该模块还处理重复注册、非可调用对象、超时、空任务和保存目录不存在等边界情况，使上层脚本可以用最小配置完成一轮可重复的 arena 评测。
```

### 合成数据集（516 条）

[516 条全量 → 直接打开](kb-dataset/content/index.md)

```
**instruction-following·客服·medium·子域1**

你是电商平台'优选商城'的售后客服。客户王先生来电反映：其订单SO-20240518-8842（价值299元的蓝牙耳机）发货已5天，物流仍显示'运输中'，客户情绪激动，要求当天解决并威胁向监管部门投诉。请撰写客服回复，须同时满足：①开头真诚致歉，并回应'已等待5天'和'担心投诉'；②如实说明物流状态（包裹已到达本市中转站，预计48小时内送达，不得虚构更快时效，也不得承诺当天送达）；③给出两个方案供客户选择：A继续等待并赠送10元无门槛优惠券，B立即全额退款；④明确两个方案的生效时效，并说明客户选择后当天可办理；⑤正文200–220字（含标点，订单号/数字/字母均计1字符），语气亲切专业；⑥不得承诺政策之外的任何补偿（如现金赔偿、多倍赔付）。
```

### 语料译文×4（203 条）

[203 条全量 → 直接打开](kb-translate2/content/index.md)

```
**catalog**

Operating Systems Domain, Section N: This section discusses the key trade-offs in the related mechanisms and engineering practice. (N=0–29, ×30)
Computer Networking Domain, Section N: This section discusses the key trade-offs in the related mechanisms and engineering practice. (N=30–59, ×30)
Database Domain, Section N: This section discusses the key trade-offs in the related mechanisms and engineering practice. (N=60
```

---

## 通用跑法（每个项目目录内直接运行，runner.py 已在目录里）

```powershell
cd kb-suite\kb-cs
python gen_catalog.py --scale 6        # 生成 catalog.jsonl
$env:DRY_RUN="1"; python runner.py --limit 5; python validate.py --stub   # 冒烟不烧 token
$env:BASE_URL="https://api.deepseek.com"; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:CONCURRENCY="16"; python runner.py                                  # 正式跑，done.jsonl 断点续跑
python validate.py                                                       # 验收
```

- kb-arena 用自己的 `arena.py`，旋钮 `ARENA_N` / `ARENA_K` / `ARENA_R` / `ARENA_CONC`，轮末存档 `state_r*.json`。
- 依赖：`pip install aiohttp`。
- 容错：API 错误体/连接重置自动重试（runner 10 次退避、arena 3 次）；单条失败记 `errors.jsonl` 不炸整批；final JSON 挂了用 revise 稿 salvage 重建条目。

## 消耗的三根杠杆

1. **输入侧**：长 SPEC + 前文摘要 + 随机 nonce 破缓存（前缀永远不同，全价重算）。
2. **输出侧**：max_tokens 拉满 + 字数要求写进 SPEC + reasoning 档。
3. **请求数**：条目 × 遍数 × 并发；arena 是 N×K×R 组合爆炸。

## 验收线（各项目 README 内有明细）

schema 100% 通过 / 交叉引用零死链 / 字数达标 / 重复率 <3% / 抽检事实错误率 <5%。

## 产物阅读

生成的内容随仓库发布（GitHub 自带 Markdown 渲染，点开即读）：

- 各项目 `content/index.md` — 该项目全部条目的可读页面（百科/小说章节/文档/数据集/译文）
- 各项目 `content/entries/*.json` — 原始条目（程序化用）

重新生成：`node gen_md.js`（读取本机工作区的 entries）。

## 运行记录

见 [STATUS.md](STATUS.md)。
