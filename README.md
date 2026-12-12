# kb-suite

六个知识库生成项目，每个条目都经过起草、评审、核查、修订、终审五道工序。

| 项目 | 内容 | 规模 |
|---|---|---|
| [kb-cs 百科](kb-cs/content/index.md) | 计算机科学百科 | 1764 条 |
| [kb-novel 小说](kb-novel/content/index.md) | 长篇连载 + 连续性核查 | 500 章 |
| [kb-docs 文档](kb-docs/content/index.md) | 代码库全量文档化 | 按仓库 |
| [kb-dataset 数据集](kb-dataset/content/index.md) | 合成评测数据集 | 2400 条 |
| [kb-translate 译文](kb-translate2/content/index.md) | 语料双向翻译 | 4 实例 × 60 段 |
| [kb-arena](kb-arena/README.md) | 自博弈评审场 | 200 篇 × 10 轮 |

## 直接阅读（首页节选）

### 计算机科学百科（159 条）

[159 条全量 → 直接打开](kb-cs/content/index.md)

```
**算法五要素**

「算法五要素」指一个合格的算法必须同时满足的五个基本性质：输入、输出、确定性、可行性与有穷性。其中，输入指算法在开始运算之前需要接收的数据或初始条件；输出指算法结束后得到的结果，没有输出的算法毫无意义；确定性要求算法的每一步骤都有明确、无歧义的定义，不同的人按照同一份描述执行，应当走出完全相同的步骤；可行性（有的教材称「能行性」或「有效性」）指算法中的每一步原则上都能被足够基本的操作（哪怕纸笔计算）在有限时间内实际完成，现实中无法执行的操作不算算法步骤；有穷性则要求算法在有限步骤内结束，不能陷入无限循环。五个要素共同划定了「算法」与普通「操作步骤描述」之间的边界：缺少其中任何一条，一个程序或流程描述就只是泛泛的步骤说明，而不能称为严格意义上的算法。
```

### 长篇连载小说（150 章）

[150 章全量 → 直接打开](kb-novel/content/index.md)

```
**第1部·第87章 新的黎明**

黎明城的议事厅已经塌了一半。
```

### 代码文档化（119 篇）

[119 篇全量 → 直接打开](kb-docs/content/index.md)

```
**kb-arena/arena.py**

arena.py 是 kb-arena 包的核心协调模块，提供 Arena 类来注册待测函数、批量执行任务、收集结果并生成可读报告。它把「注册 → 运行 → 报告 → 持久化」的流程封装成统一接口……
```

## 跑法

```powershell
cd kb-suite\kb-cs
python gen_catalog.py --scale 6     # 生成条目清单
python runner.py                    # 生成（API 配置见各 README）
python validate.py                 # 验收
```

每个项目目录自带 `runner.py`（五道工序流水线）和 `validate.py`（验收），断点续跑，中断重跑只补缺口。详见各项目 README。

## 产物

各项目的 `content/index.md` 是已生成条目的可读页面，`content/entries/*.json` 是原始数据。重新生成：`node gen_md.js`。
