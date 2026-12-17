#!/usr/bin/env python3
"""LEDGER 4mq: plant one fault at a time in the gate, the resume and the
rehearsal; each must make its test fail; then restore the file.
Run from the repository root: python3 lab/w-council-refill/plant.py"""
import subprocess, sys

G = "tools/lib/council-gate.mjs"
R = "tools/lib/council-resume.mjs"
C = "tools/lib/visual-flow-council.mjs"
W = "packages/marketing/src/marketing/services/council-worst.ts"
P = "packages/marketing/src/marketing/services/council-run.ts"
T = ["node", "--test", "tools/council-gate.test.mjs"]
M = ["npx", "vitest", "run", "tests/marketing/council-safety"]

FAULTS = [
  ("a1 no rehearsal needed", G, "  const f = dir === undefined ? null",
   "  if (true) return null;\n  const f = dir === undefined ? null", T),
  ("a2 any order's stamp counts", G, "s.orderHash !== hash", "false", T),
  ("a3 an old stamp counts", G, "if (!(now - s.passedAt <= REHEARSAL_VALID_MS) || now < s.passedAt)",
   "if (false)", T),
  ("b input checks left out", G, "out.push(...c.preflight.map(", "void (c.preflight.map(", T),
  ("c cap not checked", G, "  const list = worst.unknown.length", "  if (true) return [];\n  const list = worst.unknown.length", T),
  ("d repair/resume not required", G, "export function safetyProblems(opts) {", "export function safetyProblems(opts) {\n  if (true) return [];", T),
  ("gate not applied to a live run", C, "if (!rehearsal && !injected) {", "if (false) {", T),
  ("rehearsal stamps a refused run", C, "  if (run.status !== 'accepted') {\n    return fail(",
   "  if (rehearsal) writeStamp(opts['run-dir'], orderHash(input));\n  if (run.status !== 'accepted') {\n    return fail(", T),
  ("rehearsal records the order", C, "  if (rehearsal) {\n    writeStamp(",
   "  if (rehearsal) {\n    order.records.push(rec);\n    deps.write(file, order);\n    writeStamp(", T),
  ("resume never reads the answers", R, "if (fs.existsSync(f)) {", "if (false) {", T),
  ("resume key ignores the question", R, "`${m.id}\\n${a.phase}\\n${a.system}\\n${a.prompt}`", "`${m.id}\\n${a.phase}`", T),
  ("same order is not dealt the same", C, "rng: seededRng(orderHash(input))", "rng: Math.random", T),
  ("worst case leaves out repairs", W, "return 2 * (plain", "return 1 * (plain", M),
  ("run ignores its own input checks", P, "if (first !== undefined) stop(first);", "void first;", M),
]

def run(cmd, cwd):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr

bad = 0
for name, f, a, b, cmd in FAULTS:
    cwd = "packages/marketing" if cmd is M else "."
    path = f if cwd == "." else "../../" + f
    src = open(f).read()
    if a not in src:
        print(f"SKIP  {name}: the text to plant is gone"); bad += 1; continue
    open(f, "w").write(src.replace(a, b, 1))
    try:
        code, out = run(cmd, cwd)
    finally:
        open(f, "w").write(src)
    failed = code != 0
    print(f"{'FAILS' if failed else 'MISSED'} {name}")
    bad += 0 if failed else 1
code, _ = run(T, ".")
print("restored: gate tests", "pass" if code == 0 else "FAIL")
sys.exit(1 if bad or code else 0)
