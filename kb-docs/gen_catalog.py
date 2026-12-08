#!/usr/bin/env python3
"""扫描目标仓库 -> catalog.jsonl。用法：python gen_catalog.py TARGET_REPO [--ext .py,.md]"""
import json, os, sys

SKIP_DIRS = {".git", "node_modules", "__pycache__", "dist", "build", ".venv", "venv", ".idea"}
SKIP_NAMES = {"package-lock.json", "yarn.lock", ".DS_Store"}

def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("TARGET_REPO", ".")
    exts = tuple(sys.argv[2].split(",") if len(sys.argv) > 2 else (".py", ".md", ".js", ".ts"))
    out = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in sorted(filenames):
            if fn in SKIP_NAMES or not fn.endswith(exts):
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace("\\", "/")
            size = os.path.getsize(full)
            if size > 512_000:  # 单文件过大跳过
                continue
            out.append({"id": rel.replace("/", "-").replace(".", "-")[:80],
                        "title": rel, "category": os.path.dirname(rel) or "/",
                        "status": "pending",
                        "src": open(full, encoding="utf-8", errors="replace").read()[:128_000]})
    with open("catalog.jsonl", "w", encoding="utf-8") as f:
        for e in out:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    print(f"catalog: {len(out)} files from {root}")

if __name__ == "__main__":
    main()
