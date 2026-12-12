# kb-translate/validate.py

## kb-translate/validate.py

### 用途

本脚本是知识库翻译条目的验收校验工具（只读，不修改任何文件，结果打印到 stdout）。它扫描 entries/ 目录下所有 *.json 文件【待核-1】，逐条执行三项质量门槛检查：译文长度不得低于原文的 90%（防过度缩写或截断）、术语表 glossary 不得少于 10 条（术语覆盖）、回译说明 back_check 不得少于 200 字符（回译验证详尽度）。输出契约：OK 行为 OK   {id}，FAIL 行为 FAIL {id}: {错误}，错误标签为 译文<原文90%、glossary<10、back_check<200，汇总行为 {通过}/{总数} 通过【待核-2】。--stub 标志跳过两项长度类检查，保留 glossary≥10 硬性门槛，适用于早期开发阶段。条目缺 id 直接抛 KeyError 崩溃，JSON 解析失败同样未捕获【待核-3】。

### 参数

- **--stub**（argparse flag (store_true)）：命令行可选标志，action='store_true'，默认 False。启用后跳过译文长度≥90%与回译说明≥200字两项长度类检查，仅保留 glossary≥10 的硬性检查。适用于开发初期条目尚未完成翻译或回译说明时仍能跑通校验流程的过渡场景【待核-5】。
- **id**（str (JSON entry field, direct access e['id'])）：条目标识字段，脚本以 e['id'] 直接读取（非 .get），缺失时抛 KeyError 导致整轮校验崩溃【待核-3】。文档全部示例、测试与反例条目均显式包含 id；崩溃路径作为已知边界记录于 edges 与 test_missing_id_crashes，不出现在任何预期正常输出的示例中。
- **translation**（str (JSON entry field)）：译文字段，通过 e.get('translation', '') 读取，默认空串。校验字符长度 ≥ 原文（src 优先，回退 source，均缺省取空串）长度的 90%。原文缺省时长度取 0，非空译文恒过此检【待核-5】。
- **glossary**（list (JSON entry field)）：术语表字段，通过 e.get('glossary') or [] 读取，缺失或 None 回退空列表。检查长度 ≥ 10，是唯一不受 --stub 豁免的硬门槛。注意 glossary 为字符串时 len() 按字符计数，长字符串可能误通过【待核-3】【待核-5】。
- **back_check**（str (JSON entry field)）：回译说明字段，通过 e.get('back_check', '') 读取，默认空串。校验字符长度 ≥ 200，与译文长度检同受 --stub 控制，stub 模式跳过。目的是确保译者对回译结果有足够的说明与比对【待核-5】。

### 边界

entries/ 不存在或为空时，glob 返回空列表，n=0，打印 0/0 通过，不报错退出【待核-1】。
JSON 文件解析失败时 json.JSONDecodeError 未捕获，脚本直接崩溃，不校验后续文件【待核-3】。
条目缺 id 字段时，脚本以 e['id'] 直接读取抛 KeyError 崩溃；本文档所有条目均显式带 id【待核-3】。
--stub 跳过译文长度与 back_check 长度两项检查，glossary≥10 不可豁免，是唯一硬门槛。
原文字段优先 src，src 为空串或 falsy 时回退 source；两者皆缺省时原文长度取 0，非空译文恒过长度检。
glob 模式为 entries/*.json，目录内 .txt/.md 等非 .json 文件被排除，不参与校验【待核-1】。
JSON 顶层非 dict（如数组）时，e['id']/e.get 均抛 TypeError/AttributeError，脚本崩溃【待核-3】。
glossary 为字符串时 len() 按字符计数，长字符串可能误通过 ≥10 检查（源码若无类型防御）【待核-3】。
sorted(glob.glob(...)) 保证按文件名字典序处理，输出顺序确定可复现【待核-1】。
bad 计数器在遍历中累加，通过数 = n - bad；全部通过时输出 n/n 通过。
import sys 未使用，属冗余导入，不影响功能【待核-4】。
输出契约：OK 行为 OK   {id}（OK 后三个空格），FAIL 行为 FAIL {id}: {错误1};{错误2}，汇总行为 {通过}/{总数} 通过；测试断言均基于此契约【待核-2】。

### 示例