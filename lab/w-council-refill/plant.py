#!/usr/bin/env python3
"""LEDGER 4mq: plant one fault at a time in the gate, the resume and the
rehearsal; each must make its test fail; then restore the file.
Run from the repository root: python3 lab/w-council-refill/plant.py"""
import os, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'

G = "tools/lib/council-gate.mjs"
R = "tools/lib/council-resume.mjs"
C = "tools/lib/visual-flow-council.mjs"
W = "packages/marketing/src/marketing/services/council-worst.ts"
P = "packages/marketing/src/marketing/services/council-run.ts"
T = ["node", "--test", "tools/council-gate.test.mjs"]
M = ["npx", "vitest", "run", "tests/marketing/council-safety"]
B = ["npx", "vitest", "run", "tests/marketing/council-budget"]
MG = ["npx", "vitest", "run", "tests/review-config", "tests/council-member"]
RU = ["npx", "vitest", "run", "tests/council-members"]
RD = "packages/marketing/src/marketing/services/council-round.ts"
CT = "packages/contract/src/marketing-council.ts"
RC = "packages/media-gen/src/review-config.ts"
GM = "packages/media-gen/src/council-member.ts"
CM = "packages/runner/src/council-member.ts"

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
  ("resume key ignores the question", R, "\\n${a.system}\\n${withoutNote(a.prompt)}`)", "`)", T),
  ("same order is not dealt the same", C, "rng: seededRng(orderHash(input))", "rng: Math.random", T),
  ("worst case leaves out the refill rounds", W, "draft: 1 + refills, review: 1 + refills", "draft: 1, review: 1", M),
  # the failure budget, the ceilings, resume that files only what held
  ("a repair is not counted", RD, "  if (!take(r)) throw held(r);\n  const problem",
   "  const problem", B),
  ("a failed ask is not counted", RD, "if (!r.ctl.signal.aborted && !take(r)) throw held(r);",
   "if (false) throw held(r);", B),
  ("a retry is always allowed", RD, "if (r.slips >= MARKETING_COUNCIL_FAILURES_MAX) return false;",
   "if (false) return false;", B),
  ("the budget is three", CT, "MARKETING_COUNCIL_FAILURES_MAX = 2;", "MARKETING_COUNCIL_FAILURES_MAX = 3;", B),
  ("worst case has no slips", W, "usd: MARKETING_COUNCIL_FAILURES_MAX * largest", "usd: 0", M),
  ("an unconfirmed answer is filed", R, "      stats.asked += 1;\n",
   "      stats.asked += 1;\n      fs.writeFileSync(f, JSON.stringify({ text: r.text, costUsd: r.costUsd }));\n", T),
  ("the repair note is in the key", R, "export const withoutNote = (prompt) => prompt.replace(NOTE, '');",
   "export const withoutNote = (prompt) => prompt;", T),
  ("preflight leaves out the slips line", G, "  `${worst.slips.asks} slips at the largest ask = USD ${\n    worst.slips.usd.toFixed(2)}`, ", "  ", T),
  ("Gemini phase ceiling ignored", RC, "perPhase[phase]?.maxOutputTokens ?? limits.maxOutputTokens });", "limits.maxOutputTokens });", MG),
  ("Gemini worst ask ignores the phase", GM, "const outLimit = (phase: string) => perPhase[phase]?.maxOutputTokens\n  ?? limits.maxOutputTokens;", "const outLimit = (_phase: string) => limits.maxOutputTokens;", MG),
  ("Claude ceiling ignored", CM, "perPhase[phase]?.ceilingUsd ?? c.maxCostUsd;", "c.maxCostUsd;", RU),
  ("run ignores its own input checks", P, "if (first !== undefined) stop(first);", "void first;", M),
]

def run(cmd, cwd):
    p = subprocess.run(cmd, cwd=ROOT + cwd, capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr

bad = 0
for name, f, a, b, cmd in FAULTS:
    cwd = {id(M): "packages/marketing", id(B): "packages/marketing",
           id(MG): "packages/media-gen", id(RU): "packages/runner"}.get(
        id(cmd), ".")
    f = ROOT + f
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
