#!/usr/bin/env python3
"""验收：译文长度 ≥ 原文90%、术语表≥10、回译说明≥200。用法：python validate.py [--stub]"""
import argparse, glob, json, sys

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--stub", action="store_true")
    a = ap.parse_args()
    bad = 0
    for f in sorted(glob.glob("entries/*.json")):
        e = json.load(open(f, encoding="utf-8"))
        errs = []
        src = e.get("src") or e.get("source") or ""
        tr = e.get("translation") or ""
        if not a.stub and len(tr) < len(src) * 0.9:
            errs.append("译文<原文90%")
        if len(e.get("glossary") or []) < 10: errs.append("glossary<10")
        if not a.stub and len(e.get("back_check", "")) < 200: errs.append("back_check<200")
        eid = e.get('id', f.split('\\')[-1].replace('.json',''))
        if errs:
            bad += 1; print(f"FAIL {eid}: {'; '.join(errs)}")
        else:
            print(f"OK   {eid}")
    n = len(glob.glob('entries/*.json'))
    print(f"\n{n-bad}/{n} 通过")

if __name__ == "__main__":
    main()
