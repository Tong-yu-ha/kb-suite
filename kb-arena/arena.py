#!/usr/bin/env python3
"""arena — 自博弈评审场。用法见 README；DRY_RUN=1 只走管道不烧 token。"""
import asyncio, json, os, random, re, string, sys, time
import aiohttp

async def call(s, prompt):
    body = {"model": os.environ.get("MODEL", "deepseek-reasoner"),
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": int(os.environ.get("MAX_TOKENS", "8192"))}
    last = None
    for attempt in range(3):
        try:
            async with s.post(f"{os.environ['BASE_URL']}/chat/completions",
                              headers={"Authorization": f"Bearer {os.environ['API_KEY']}"},
                              json=body, timeout=aiohttp.ClientTimeout(total=300)) as r:
                d = await r.json()
                if "choices" not in d:
                    raise RuntimeError(f"HTTP {r.status}: {str(d)[:120]}")
                return d["choices"][0]["message"]["content"], d.get("usage", {})
        except Exception as e:
            last = e
            await asyncio.sleep(min(15, 2 * (attempt + 1)))
    raise last

def stub_text(i, rnd):
    return f"第{i}篇第{rnd}轮正文占位。" * 300

async def main():
    dry = os.environ.get("DRY_RUN") == "1"
    N, K, R = int(os.environ.get("ARENA_N", "200")), int(os.environ.get("ARENA_K", "5")), \
              int(os.environ.get("ARENA_R", "10"))
    spec = open("SPEC.md", encoding="utf-8").read()
    os.makedirs("entries", exist_ok=True)
    done = {json.loads(l)["id"] for l in open("done.jsonl", encoding="utf-8")} \
        if os.path.exists("done.jsonl") else set()
    arts = {f"a{i:03d}": {"title": f"立场{i}", "text": stub_text(i, 0), "score": 50}
            for i in range(N) if f"a{i:03d}" not in done}
    # 断点续：载入最高轮存档
    import glob as _g
    _states = sorted(_g.glob("state_r*.json"), key=lambda p: int(p.split("r")[-1].split(".")[0]))
    start_rnd = 1
    if _states and not dry:
        arts = json.load(open(_states[-1], encoding="utf-8"))
        start_rnd = int(_states[-1].split("r")[-1].split(".")[0]) + 1
        print(f"resume from {_states[-1]}", flush=True)
    usage = {"prompt": 0, "completion": 0}
    sem = asyncio.Semaphore(int(os.environ.get("ARENA_CONC", "16")))
    async with aiohttp.ClientSession() as s:
        for rnd in range(start_rnd, R + 1):
            keys = list(arts)
            # 1) 评审：所有 (被评, 评审) 对并发
            tasks = []
            for kid in keys:
                reviewers = random.sample([k for k in keys if k != kid], min(K, len(keys) - 1))
                for rk in reviewers:
                    tasks.append((kid, rk))
            if not dry and tasks:
                async def review_task(kid, rk):
                    nonce = "".join(random.choices(string.ascii_letters, k=16))
                    try:
                        async with sem:
                            txt, u = await call(s, f"[{nonce}]\n{spec}\n\n【被评审】\n{arts[kid]['text']}\n\n【评审立场】\n{arts[rk]['title']}\n\n引用原文具体段落给评审意见与评分(0-100)。")
                        usage["prompt"] += u.get("prompt_tokens", 0)
                        usage["completion"] += u.get("completion_tokens", 0)
                        return kid, rk, txt
                    except Exception as ex:
                        print(f"review fail {kid}<-{rk}: {str(ex)[:80]}", flush=True)
                        return kid, rk, f"(评审失败: {str(ex)[:100]})"
                for kid, rk, txt in await asyncio.gather(*[
                        review_task(kid, rk) for kid, rk in tasks]):
                    arts[kid].setdefault("critiques_received", []).append(
                        {"from": rk, "points": txt[:500]})
            # 2) 修订：并发
            if not dry and keys:
                async def revise_task(kid):
                    nonce = "".join(random.choices(string.ascii_letters, k=16))
                    try:
                        async with sem:
                            txt, u = await call(s, f"[{nonce}]\n{spec}\n\n【本章】\n{arts[kid]['text']}\n\n【收到的评审】\n{arts[kid]['critiques_received']}\n\n逐条回应并修订正文。")
                        usage["prompt"] += u.get("prompt_tokens", 0)
                        usage["completion"] += u.get("completion_tokens", 0)
                        return kid, txt
                    except Exception as ex:
                        print(f"revise fail {kid}: {str(ex)[:80]}", flush=True)
                        return kid, arts[kid]["text"]
                for kid, txt in await asyncio.gather(*[revise_task(k) for k in keys]):
                    arts[kid]["text"] = txt
                    arts[kid]["round"] = rnd
            # 3) 淘汰末位 10%，补新篇
            if not dry and rnd < R:
                ranked = sorted(arts.items(), key=lambda kv: kv[1]["score"])
                drop = [k for k, _ in ranked[:max(1, N // 10)]]
                for d in drop: del arts[d]
                for i in range(len(drop)):
                    nid = f"n{rnd}-{i:03d}"
                    arts[nid] = {"title": f"补位{nid}", "text": stub_text(i, rnd), "score": 50}
            print(f"round {rnd}/{R} 文章{len(arts)}", flush=True)
            json.dump(arts, open(f"state_r{rnd}.json", "w", encoding="utf-8"),
                      ensure_ascii=False)  # 轮末存档，crash 可续
            if dry: break
    for kid, a in arts.items():
        json.dump({"id": kid, **a}, open(f"entries/{kid}.json", "w", encoding="utf-8"),
                  ensure_ascii=False)
    print(f"DONE 文章{len(arts)} 用量{usage}")

if __name__ == "__main__":
    asyncio.run(main())
