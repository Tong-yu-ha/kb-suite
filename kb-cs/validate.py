#!/usr/bin/env python3
"""验收：schema + 字数 + 交叉引用零死链。用法：python validate.py [--stub]"""
import argparse, glob, json, sys

CAT = {json.loads(l)["id"] for l in open("catalog.jsonl", encoding="utf-8")}
REQ = [("definition", 150), ("mechanism", 300)]
def lenz(s): return len(s or "")

def check(e, stub):
    errs = []
    for k, n in REQ:
        if lenz(e.get(k)) < n: errs.append(f"{k}<{n}")
    ex = e.get("examples") or []
    if len(ex) < 3: errs.append("examples<3")
    for i, x in enumerate(ex):
        if lenz(x.get("detail")) < 80: errs.append(f"examples[{i}].detail<80")
    qa = e.get("qa") or []
    if len(qa) < 5: errs.append("qa<5")
    for i, q in enumerate(qa):
        if lenz(q.get("q")) < 30 or lenz(q.get("a")) < 150:
            errs.append(f"qa[{i}]短")
    cr = e.get("cross_refs") or []
    if len(cr) < 5: errs.append("cross_refs<5")
    if not stub:
        dead = [r for r in cr if r not in CAT]
        if dead: errs.append(f"死链:{','.join(dead)}")
    mc = e.get("misconceptions") or []
    if len(mc) < 3: errs.append("misconceptions<3")
    for i, m in enumerate(mc):
        if lenz(m.get("why")) < 60: errs.append(f"misconceptions[{i}].why<60")
    if not stub and (e.get("word_count") or 0) < 2000: errs.append("word_count<2000")
    return errs

def main():
    stub = "--stub" in sys.argv
    files = sorted(glob.glob("entries/*.json"))
    bad = 0
    for f in files:
        e = json.load(open(f, encoding="utf-8"))
        errs = check(e, stub)
        if errs:
            bad += 1
            print(f"FAIL {e['id']}: {'; '.join(errs)}")
        else:
            print(f"OK   {e['id']}")
    total = len(files)
    print(f"\n{total-bad}/{total} 通过" + ("（stub 模式：字数/死链未验）" if stub else ""))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
