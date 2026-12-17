#!/usr/bin/env python3
"""Plants one fault at a time, records the failing test, restores the
file, and records the passing run (LEDGER 4lc: plant the fault, record
the failure, remove it, see it pass). Run from the repository root."""
import shutil, subprocess, sys, pathlib
ROOT = pathlib.Path('.').resolve()
OUT = ROOT / 'lab/w-floor-gate/proofs'
V = 'packages/contract/src/marketing-floor-verdict.ts'
J = 'packages/marketing/src/marketing/services/floor-judge.ts'
L = 'packages/marketing/src/marketing/services/job-launch.ts'
G = 'tools/lib/floor-gate.mjs'
P = 'packages/marketing/src/marketing/services/council-prompts.ts'
R = 'packages/contract/src/marketing-floor.ts'
VT = 'cd packages/marketing && npx vitest run tests/marketing/'
NT = 'node --import tsx --test tools/floor-gate.test.mjs'
FAULTS = [
 ('1-below-lowest-not-refused', V,
  'if ((ours[c] as number) < lowest[c])', 'if (false)',
  VT + 'floor-judge.test.ts'),
 ('2-below-median-not-refused', V, 'if (mine < mid)', 'if (false)',
  VT + 'floor-judge.test.ts'),
 ('3-judge-order-ignored', J,
  'const order = d.shuffle<Entry>([{ who: "ours", cap: i.ours },\n    ...caps]);',
  'const order: Entry[] = [{ who: "ours", cap: i.ours }, ...caps];',
  VT + 'floor-judge.test.ts'),
 ('4-speed-from-the-model', J,
  'c === "speed" ? (still || !m ? null : marketingFloorSpeed(m))',
  'c === "speed" ? (still || !m ? null : (j as any)?.speed ?? 10)',
  VT + 'floor-judge.test.ts'),
 ('5-final-approval-without-verdict', L, 'if (floor.length > 0) {',
  'if (false) {', VT + 'floor-gate.test.ts'),
 ('6-send-before-the-floor', G,
  "if (!seenByPeople(to, ownSite)) return [];",
  "return [];", NT),
 ('7-sign-off-before-the-floor', G,
  "return floorShownProblems(order, 'pictures', picturesShown(body),",
  "return [] || floorShownProblems(order, 'pictures', picturesShown(body),",
  NT),
 ('8-council-packet-without-the-floor', P,
  'data("the floor of this sector: no concept may be judged below these "\n    + "sites", floorText(i)),', '',
  'cd packages/runner && npx vitest run tests/council-floor.test.ts'),
 ('9-a-site-dropped-from-the-list', R,
  '  site("software", "Granola", "granola.ai"),\n', '',
  'cd packages/contract && npx vitest run tests/marketing-floor.test.ts'),
 ('10-rounds-not-held-after-two-returns', V,
  'return round < MARKETING_FLOOR_ROUNDS_MAX ? "back" : "held";',
  'return "back";', VT + 'floor-judge.test.ts'),
 ('11-a-failed-capture-not-replaced', J,
  '''    } catch (e) {
      notes.push(''',
  '''    } catch (e) {
      throw e;
      notes.push(''', VT + 'floor-judge.test.ts'),
 ('12-judge-model-not-checked', 'tools/lib/floor-run.mjs',
  'if (r.model !== seat) {', 'if (false) {',
  'node --test tools/floor-run.test.mjs'),
 ('13-page-scored-on-fewer-than-ten', J,
  'const need = still ? MARKETING_FLOOR_PICTURE_POINTS\n    : MARKETING_FLOOR_CRITERIA;',
  'const need = MARKETING_FLOOR_PICTURE_POINTS;', VT + 'floor-judge.test.ts'),
]
def run(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    out = r.stdout + r.stderr
    keep = [l for l in out.splitlines() if any(k in l for k in
      ('FAIL', '✗', '×', 'not ok', 'Tests ', '# pass', '# fail'))]
    return r.returncode, '\n'.join(keep[:14])
for name, f, old, new, cmd in FAULTS:
    path = ROOT / f
    src = path.read_text()
    if old not in src:
        print('NO MATCH', name); continue
    shutil.copy(path, path.with_suffix(path.suffix + '.bak'))
    try:
        path.write_text(src.replace(old, new, 1))
        c1, o1 = run(cmd)
    finally:
        shutil.move(str(path.with_suffix(path.suffix + '.bak')), path)
    c2, o2 = run(cmd)
    (OUT / f'{name}.txt').write_text(
      f'fault planted in {f}\n  - {old!r}\n  + {new!r}\n\n'
      f'with the fault: exit {c1}\n{o1}\n\nfault removed: exit {c2}\n{o2}\n')
    print(name, 'fails with fault:', c1 != 0, '| passes after:', c2 == 0)
