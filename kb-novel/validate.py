#!/usr/bin/env python3
"""验收：字数 800–1200、伏笔登记、时间线字段齐全。用法：python validate.py [--stub]"""
import argparse, glob, json, sys

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stub", action="store_true")
    a = ap.parse_args()
    bad = 0
    for f in sorted(glob.glob("entries/*.json")):
        e = json.load(open(f, encoding="utf-8"))
        errs = []
        try: wc = int(e.get("word_count") or 0)
        except (TypeError, ValueError): wc = 0
        if not a.stub and not (800 <= wc <= 1200): errs.append(f"字数{wc}")
        if not e.get("text"): errs.append("text缺失")
        if "foreshadow" not in e or "threads" not in e: errs.append("伏笔字段缺失")
        if "timeline" not in e: errs.append("timeline缺失")
        eid = e.get('id', f.split('\\')[-1].replace('.json',''))
        if errs:
            bad += 1; print(f"FAIL {eid}: {'; '.join(errs)}")
        else:
            print(f"OK   {eid} 伏笔+{len(e.get('foreshadow') or [])} 收{len(e.get('threads') or [])}")
    print(f"\n{len(glob.glob('entries/*.json'))-bad}/{len(glob.glob('entries/*.json'))} 通过")

if __name__ == "__main__":
    main()
