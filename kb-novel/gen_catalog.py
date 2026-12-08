#!/usr/bin/env python3
"""生成 100 章大纲 -> catalog.jsonl（runner 直接复用）。"""
import json

ACTS = [(1, 30, "入局"), (31, 70, "博弈"), (71, 100, "终局")]
THEMES = {
  "入局": ["旧城来信", "雨夜客来", "灯下问名", "巷口旧事", "账房密语", "渡口无船",
           "井台夜话", "庙会迷踪", "雪落无声", "长街灯火"],
  "博弈": ["双线暗手", "棋到中盘", "故人重逢", "假面舞会", "密室对峙", "账本现世",
           "血书之谜", "双城记", "暗度陈仓", "风暴将至"],
  "终局": ["摊牌时刻", "旧账清算", "孤注一掷", "终局之弈", "尘埃落定", "余烬",
           "新的黎明", "长路归途", "尾声一问", "全书完"],
}

def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--books", type=int, default=1, help="套书数，每套100章")
    args = ap.parse_args()
    out = []
    for book in range(1, args.books + 1):
        n = 0
        for ai, (a, b, act) in enumerate(ACTS, 1):
            for k in range(a, b + 1):
                n += 1
                out.append({"id": f"b{book}-ch-{n:03d}",
                            "title": f"第{book}部·第{n}章 {THEMES[act][(n-1) % len(THEMES[act])]}",
                            "category": f"卷{ai}/{act}", "status": "pending"})
    with open("catalog.jsonl", "w", encoding="utf-8") as f:
        for e in out:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    print(f"outline: {len(out)} chapters")

if __name__ == "__main__":
    main()
