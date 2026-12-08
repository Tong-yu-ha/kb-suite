#!/usr/bin/env python3
"""arena — 自博弈评审场。用法见 README；DRY_RUN=1 只走管道不烧 token。"""
import asyncio, json, os, random, re, string, sys, time
import aiohttp

async def call(s, prompt):
    body = {"model": os.environ.get("MODEL", "deepseek-reasoner"),
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": int(os.environ.get("MAX_TOKENS", "8192"))}
    async with s.post(f"{os.environ['BASE_URL']}/chat/completions",
                      headers={"Authorization": f"Bearer {os.environ['API_KEY']}"},
                      json=body) as r:
        d = await r.json()
        return d["choices"][0]["message"]["content"], d.get("usage", {})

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
    usage = {"prompt": 0, "completion": 0}
    async with aiohttp.ClientSession() as s:
        for rnd in range(1, R + 1):
            keys = list(arts)
            for kid in keys:                      # 1) 每篇被 K 篇评审
                reviewers = random.sample([k for k in keys if k != kid], min(K, N - 1))
                for rk in reviewers:
                    if dry: continue
                    nonce = "".join(random.choices(string.ascii_letters, k=16))
                    txt, u = await call(s, f"[{nonce}]\n{spec}\n\n【被评审】\n{arts[kid]['text']}\n\n【评审立场】\n{arts[rk]['title']}\n\n引用原文具体段落给评审意见与评分(0-100)。")
                    usage["prompt"] += u.get("prompt_tokens", 0)
                    usage["completion"] += u.get("completion_tokens", 0)
                    arts[kid].setdefault("critiques_received", []).append(
                        {"from": rk, "points": txt[:500]})
            for kid in keys:                      # 2) 每篇按评审修订
                if dry: continue
                nonce = "".join(random.choices(string.ascii_letters, k=16))
                txt, u = await call(s, f"[{nonce}]\n{spec}\n\n【本章】\n{arts[kid]['text']}\n\n【收到的评审】\n{arts[kid]['critiques_received']}\n\n逐条回应并修订正文。")
                usage["prompt"] += u.get("prompt_tokens", 0)
                usage["completion"] += u.get("completion_tokens", 0)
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
            if dry: break
    for kid, a in arts.items():
        json.dump({"id": kid, **a}, open(f"entries/{kid}.json", "w", encoding="utf-8"),
                  ensure_ascii=False)
    print(f"DONE 文章{len(arts)} 用量{usage}")

if __name__ == "__main__":
    asyncio.run(main())
