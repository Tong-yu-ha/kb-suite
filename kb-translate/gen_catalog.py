#!/usr/bin/env python3
"""扫描语料目录 -> catalog.jsonl（每文件 × 2方向）。用法：python gen_catalog.py CORPUS_DIR"""
import json, os, sys

def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("CORPUS_DIR", ".")
    out = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d.startswith(".")]
        for fn in sorted(filenames):
            if not fn.endswith((".txt", ".md", ".rst")): continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace("\\", "/")
            src = open(full, encoding="utf-8", errors="replace").read()
            for i in range(0, len(src), 180_000):   # 大文件按段切
                chunk = src[i:i + 180_000]
                out.append({"id": f"{rel.replace('/','-')[:60]}-{i//180_000}",
                            "title": f"{rel}#{i//180_000}", "category": os.path.dirname(rel) or "/",
                            "src": chunk, "status": "pending"})
    with open("catalog.jsonl", "w", encoding="utf-8") as f:
        for e in out:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    chars = sum(len(e["src"]) for e in out)
    print(f"corpus: {len(out)} chunks, {chars/1e6:.1f}M chars -> 双向翻译约 {chars*2/1e6:.0f}M 输出字符")

if __name__ == "__main__":
    main()
