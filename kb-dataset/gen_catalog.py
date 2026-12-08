#!/usr/bin/env python3
"""任务类型 × 领域 × 难度 网格 -> catalog.jsonl（~300 条）。"""
import json

TASKS = ["instruction-following", "classification", "qa", "adversarial",
        "code", "extraction", "rewriting", "safety-edge"]
DOMAINS = ["客服", "金融", "医疗", "法律", "教育", "电商", "政务", "编程", "写作", "数据分析"]
DIFF = ["easy", "medium", "hard"]

def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--scale", type=int, default=1, help="领域×任务网格的重复倍数（换子领域）")
    args = ap.parse_args()
    out, n = [], 0
    for rep in range(args.scale):
        for t in TASKS:
            for d in DOMAINS:
                for dif in DIFF:
                    n += 1
                    out.append({"id": f"ds-{n:03d}",
                                "title": f"{t}·{d}·{dif}·子域{rep+1}",
                                "category": f"{t}/{d}", "difficulty": dif, "status": "pending"})
    with open("catalog.jsonl", "w", encoding="utf-8") as f:
        for e in out:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    print(f"dataset spec: {len(out)} items")

if __name__ == "__main__":
    main()
