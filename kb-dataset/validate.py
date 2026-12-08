#!/usr/bin/env python3
"""验收：schema + 查重（dedup_key 重复率）。用法：python validate.py [--stub]"""
import argparse, glob, json, re, sys
from collections import Counter

def norm(s):
    return re.sub(r"[^\w]", "", (s or "").lower())[:120]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--stub", action="store_true")
    a = ap.parse_args()
    bad, keys = 0, []
    for f in sorted(glob.glob("entries/*.json")):
        e = json.load(open(f, encoding="utf-8"))
        errs = []
        if len(e.get("prompt", "")) < 120: errs.append("prompt<120")
        if len(e.get("answer", "")) < 200 and not e["answer"].startswith("```"): errs.append("answer<200")
        if len(e.get("rubric") or []) < 3: errs.append("rubric<3")
        if not e.get("dedup_key"): errs.append("dedup_key缺失")
        if errs:
            bad += 1; print(f"FAIL {e['id']}: {'; '.join(errs)}")
        else:
            keys.append(norm(e["prompt"] + e["title"]))
            print(f"OK   {e['id']}")
    dup = sum(v - 1 for v in Counter(keys).values() if v > 1)
    n = len(keys)
    print(f"\n{n-bad}/{n} 通过；重复率 {dup}/{n} = {dup/max(n,1):.1%}")

if __name__ == "__main__":
    main()
