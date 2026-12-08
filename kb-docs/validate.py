#!/usr/bin/env python3
"""验收：字段齐全 + 示例/测试代码块存在。用法：python validate.py [--stub]"""
import argparse, glob, json, sys

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--stub", action="store_true")
    a = ap.parse_args()
    bad = 0
    for f in sorted(glob.glob("entries/*.json")):
        e = json.load(open(f, encoding="utf-8"))
        errs = []
        if len(e.get("purpose", "")) < 200: errs.append("purpose<200")
        if len(e.get("params") or []) < 3: errs.append("params<3")
        if len(e.get("edges") or []) < 5: errs.append("edges<5")
        ex = e.get("examples") or []
        if len(ex) < 3 or not all(x.get("code") for x in ex): errs.append("examples<3或空")
        if not (e.get("counterexample") or {}).get("code"): errs.append("counterexample空")
        if not (e.get("test") or {}).get("code"): errs.append("test空")
        if errs:
            bad += 1; print(f"FAIL {e['id']}: {'; '.join(errs)}")
        else:
            print(f"OK   {e['id']}")
    n = len(glob.glob('entries/*.json'))
    print(f"\n{n-bad}/{n} 通过")

if __name__ == "__main__":
    main()
