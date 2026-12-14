"""Check every skills/*/sources.md: each '## S<n>' heading is
followed by a '- ' line, and no source id appears twice."""
import glob
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
bad = False
for f in sorted(glob.glob(os.path.join(ROOT, "skills/*/sources.md"))):
    t = open(f, encoding="utf-8").read()
    broken = re.findall(r"(?m)^## S\d+\n(?!- )", t)
    ids = re.findall(r"(?m)^## (S\d+)$", t)
    dups = sorted({i for i in ids if ids.count(i) > 1})
    if broken or dups:
        print(f, len(broken), "broken; dups", dups[:5])
        bad = True
print("SOURCES BROKEN" if bad else "sources ok")
raise SystemExit(1 if bad else 0)
