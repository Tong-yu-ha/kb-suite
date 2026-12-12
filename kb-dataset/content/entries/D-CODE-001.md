# 日志聚合统计函数实现

## 日志聚合统计函数实现

*code · 编程 · medium*

### 题面

请用 Python 实现函数 aggregate_logs(logs: list[dict]) -> dict。logs 中每条记录可能包含 timestamp、service、severity、message 等字段；severity 只接受 INFO、WARN、ERROR 三种合法值。函数需忽略任何缺少 service 或 severity 的记录，以及 severity 不在合法值内的记录；按 service 聚合合法记录数，返回 {'service_name': count} 字典，service 按字母升序排列。不要使用 pandas，仅用标准库。

### 参考答案

from collections import defaultdict

def aggregate_logs(logs):
    valid = {'INFO', 'WARN', 'ERROR'}
    counts = defaultdict(int)
    for item in logs:
        if not isinstance(item, dict):
            continue
        service = item.get('service')
        severity = item.get('severity')
        if not service or severity not in valid:
            continue
        counts[service] += 1
    return dict(sorted(counts.items()))

### 评分点

- 正确过滤缺少 service 或 severity 的记录
- 仅统计 INFO、WARN、ERROR 三种合法 severity
- 返回按 service 字母升序排列的计数字典
- 不依赖第三方库，能处理异常输入而不崩溃