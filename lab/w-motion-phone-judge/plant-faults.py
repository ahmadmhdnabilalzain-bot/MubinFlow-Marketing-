# Plants one fault at a time in the source, runs the test that guards
# the rule, and records that it fails; then restores and records that
# it passes (LEDGER 4lc). Run from the repository root.
import subprocess, sys
S = 'packages/marketing/src/marketing/services/'
C = 'packages/contract/src/marketing-floor-all.ts'
T = 'tools/lib/'
VT = ['npx', 'vitest', 'run', 'tests/marketing/floor-live']
NT = ['node', '--test', 'tools/live-gather.test.mjs']
FAULTS = [
 ('a figure worse than the best reference is not held below it', S+'floor-live.ts',
  'out.ours = Math.min(out.ours, clamp(hi - 0.1));', 'out.ours = out.ours;', VT),
 ('a dead stop does not lower the motion cap', S+'floor-live.ts',
  '10 - 2 * f.deadStops', '10 - 0 * f.deadStops', VT),
 ('a sideways overflow does not lower the phone', S+'floor-live.ts',
  '(w.overflow ? 4 : 0)', '(w.overflow ? 0 : 0)', VT),
 ('an unknown fact of ours is given the benefit of the doubt', S+'floor-live.ts',
  '|| (v === null && !ours) ? n : 0', '|| v === null ? n : 0', VT),
 ('a reference not judged is left unnamed', S+'floor-live-judge.ts',
  'gap(res, id, a, "was not judged")', 'void 0', VT),
 ('the verdict skips the live-aspect check', C,
  'out.push(...live);', '', VT),
 ('a gap no longer fails the verdict', C,
  '&& v.liveGaps.length === 0 && live.length === 0', '', VT),
 ('a held file is copied without its hash checked', T+'live-evidence.mjs',
  '|| sha256(from) !== hash', '', NT),
]
bad = 0
for name, f, a, b, cmd in FAULTS:
  src = open(f).read()
  assert a in src, f'{name}: text to plant not found'
  cwd = 'packages/marketing' if cmd is VT else '.'
  def run():
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True).returncode
  try:
    open(f, 'w').write(src.replace(a, b, 1))
    planted = run()
  finally:
    open(f, 'w').write(src)
  clean = run()
  ok = planted != 0 and clean == 0
  bad += not ok
  print(f"{'ok ' if ok else 'BAD'} {name}: planted exit {planted}, "
        f"removed exit {clean}")
sys.exit(1 if bad else 0)
