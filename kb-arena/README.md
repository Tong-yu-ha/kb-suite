# kb-arena — 自博弈评审场（方向 F，组合爆炸消耗器）

N 篇文章 × R 轮 × 每篇被 K 篇评审 → **请求数 N×K×R**。
默认 200 篇 × 10 轮 × 5 评审 = **1 万次评审 + 2000 次修订**，每次输入 6k+ → 输入约 8000 万 token，输出约 3000 万。

## 跑法

```powershell
cd kb-arena
$env:DRY_RUN="1"; python arena.py                 # 冒烟
$env:BASE_URL="..."; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
$env:ARENA_N="200"; $env:ARENA_K="5"; $env:ARENA_R="10"
$env:MAX_TOKENS="16384"; python arena.py           # 正式跑
```

## 提速
`ARENA_N`/`ARENA_K`/`ARENA_R` 三个旋钮直接乘起来；评审互相独立，可给评审段加 asyncio.gather 再翻几倍速度。
## 验收线
round 字段 1..R 全覆盖；每篇 critiques_received ≥ K×R；末位淘汰记录存在。
