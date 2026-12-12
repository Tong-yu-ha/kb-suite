#!/usr/bin/env python3
"""通用五遍 runner：起草→评审→核查→修订→终审。

用法（项目目录内）：
  $env:DRY_RUN="1"; python runner.py --limit 5     # 冒烟：不调API，生成stub条目
  $env:BASE_URL="https://api.deepseek.com"; $env:API_KEY="sk-..."; $env:MODEL="deepseek-reasoner"
  $env:CONCURRENCY="8"; python runner.py          # 正式跑，自动断点续跑
依赖：pip install aiohttp
"""
import argparse, asyncio, json, os, random, re, string, sys, time
import aiohttp

PASSES = ["draft", "review", "factcheck", "revise", "final"]
VAR = {
    "draft":   lambda c: {"SPEC": c["spec"], "SUMMARY": c["summary"], "ID": c["id"],
                         "TITLE": c["title"], "CATEGORY": c["category"]},
    "review":  lambda c: {"SPEC": c["spec"], "DRAFT": c.get("draft", "")},
    "factcheck": lambda c: {"SPEC": c["spec"], "DRAFT": c.get("draft", ""),
                            "FEEDBACK": c.get("feedback", "（无）")},
    "revise":  lambda c: {"SPEC": c["spec"], "DRAFT": c.get("revised", c.get("draft", "")),
                          "FEEDBACK": c.get("feedback", "（无）"),
                          "FACT": c.get("fact", "（无）")},
    "final":   lambda c: {"SPEC": c["spec"], "DRAFT": c.get("revised", c.get("draft", ""))},
}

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
                data = await r.json()
                if "choices" not in data:      # 429/HTML 错误体，当可重试
                    raise RuntimeError(f"HTTP {r.status}: {str(data)[:120]}")
                u = data.get("usage", {})
                return (data["choices"][0]["message"]["content"], u)
        except Exception as e:
            last = e
            await asyncio.sleep(min(15, 2 * (attempt + 1)))
    raise last

def stub(c, refs):
    """DRY_RUN 通用 stub：字段全给、各项目 validate 都能过最低规格。"""
    def p(s, n): return s * max(1, n // len(s) + 1)
    return {"id": c["id"], "title": c["title"], "category": c.get("category", ""),
            "definition": p("定义占位。", 160), "mechanism": p("机制占位。", 320),
            "purpose": p("用途占位。", 220),
            "params": [{"name": f"参数{i}", "type": "str", "detail": p("参数说明占位。", 70)}
                       for i in range(3)],
            "edges": [f"边界{i}：占位说明。" for i in range(5)],
            "examples": [{"name": f"实例{i}", "detail": p("实例细节占位。", 90),
                          "code": "x = 1", "explain": p("示例解释占位。", 50)} for i in range(3)],
            "qa": [{"q": p("问题占位。", 35), "a": p("答案占位。", 160)} for _ in range(5)],
            "counterexample": {"code": "raise RuntimeError()", "why": p("反例原因占位。", 90)},
            "test": {"code": "def test_x(): assert True", "what": p("测试说明占位。", 50)},
            "prompt": p("用户prompt占位，包含场景与约束条件。", 130),
            "answer": p("标准答案占位。", 220),
            "rubric": [{"point": p("评分点占位。", 20)} for _ in range(3)],
            "glossary": [{"term": f"术语{i}", "source": "源词", "target": "译词"} for i in range(10)],
            "back_check": p("回译差异说明占位。", 220),
            "text": p("正文占位段落。", 900),
            "foreshadow": ["伏笔占位"], "threads": [], "timeline": {"day": 1, "place": "占位"},
            "difficulty": c.get("difficulty", "medium"),
            "cross_refs": refs[:5],
            "misconceptions": [{"wrong": "误解占位。", "why": p("原因占位。", 70)} for _ in range(3)],
            "word_count": 2000, "dedup_key": c["id"],
            "tokens": {"prompt": 0, "completion": 0}}

async def _one(s, cfg, dry, refs):
    c = cfg  # 整条并入，prompts 里可引用任意字段（如 src）
    texts, usage = {}, {"prompt": 0, "completion": 0}
    for name in PASSES:
        if dry:
            texts[name] = ""
            continue
        prompt = json.load(open("prompts.json", encoding="utf-8"))[name]
        prompt = prompt.format(**{**VAR[name](c), **c})
        nonce = "".join(random.choices(string.ascii_letters, k=16))
        txt, u = await call(s, f"[{nonce}]\n" + prompt)
        texts[name] = txt
        usage["prompt"] += u.get("prompt_tokens", 0)
        usage["completion"] += u.get("completion_tokens", 0)
        if name == "draft":
            c["draft"] = txt
        elif name == "review":
            c["feedback"] = txt
        elif name == "factcheck":
            c["fact"] = txt
        elif name == "revise":
            c["revised"] = txt
    if dry:
        entry = stub(c, refs)
    else:
        m = re.search(r"\{.*\}", texts["final"] or "", re.S)
        if not m:
            # salvage：final 挂了就拿 revise 稿重建条目（翻译类项目通用）
            gs = re.findall(r"\{[^{}]*\"term\"[^{}]*\}", texts.get("revise", ""), re.S)
            entry = {"id": c["id"], "title": c["title"],
                     "translation": texts.get("revised", ""),
                     "glossary": gs[:20],
                     "back_check": texts.get("fact", ""),
                     "word_count": len(texts.get("revised", ""))}
        else:
            try:
                entry = json.loads(m.group(0))
            except json.JSONDecodeError:
                gs = re.findall(r"\{[^{}]*\"term\"[^{}]*\}", texts.get("revise", ""), re.S)
                entry = {"id": c["id"], "title": c["title"],
                         "translation": texts.get("revised", ""),
                         "glossary": gs[:20],
                         "back_check": texts.get("fact", ""),
                         "word_count": len(texts.get("revised", ""))}
        entry["tokens"] = usage
    entry["passes"] = {p_: texts[p_] for p_ in PASSES if p_ in texts}
    with open(f"entries/{c['id']}.json", "w", encoding="utf-8") as f:
        json.dump(entry, f, ensure_ascii=False, indent=1)
    with open("done.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps({"id": c["id"], "tokens": usage}, ensure_ascii=False) + "\n")
    with open("usage.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps({"id": c["id"], "ts": time.strftime("%F %T"),
                            **usage}, ensure_ascii=False) + "\n")
    if not dry:
        c["summary"] = (c["summary"] + f"\n- {c['title']}："
                        + ((entry.get("definition") or "")[:60]) + "\n")[-3000:]
    return c["id"]

async def one(s, cfg, sem, dry, refs):
    async with sem:
        try:
            return await _one(s, cfg, dry, refs)
        except Exception as e:
            with open("errors.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps({"id": cfg["id"], "error": str(e)[:300],
                                    "ts": time.strftime("%F %T")}, ensure_ascii=False) + "\n")
            print(f"FAIL {cfg['id']}: {str(e)[:150]}", flush=True)
            return None

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()
    dry = os.environ.get("DRY_RUN") == "1"
    catalog = [json.loads(l) for l in open("catalog.jsonl", encoding="utf-8")]
    done = {json.loads(l)["id"] for l in open("done.jsonl", encoding="utf-8")} \
        if os.path.exists("done.jsonl") else set()
    todo = [e for e in catalog if e["id"] not in done][: args.limit or None]
    print(f"DRY_RUN={dry} todo={len(todo)} done={len(done)}")
    os.makedirs("entries", exist_ok=True)
    spec = open("SPEC.md", encoding="utf-8").read()
    ids = [e["id"] for e in catalog]
    sem = asyncio.Semaphore(int(os.environ.get("CONCURRENCY", "8")))
    async with aiohttp.ClientSession() as s:
        t0 = time.time()
        for i in range(0, len(todo), 64):
            batch = todo[i:i + 64]
            await asyncio.gather(*[one(s, {**e, "spec": spec, "summary": ""}, sem, dry, ids)
                                    for e in batch])
            print(f"  {min(i+64, len(todo))}/{len(todo)} 用时{time.time()-t0:.0f}s", flush=True)
    print("DONE")

if __name__ == "__main__":
    asyncio.run(main())
