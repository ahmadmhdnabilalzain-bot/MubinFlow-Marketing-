"""Makes the hard website order from the launch walk of this tree, into
tests/journeys. Remove tests/journeys/proof-hard* after the run."""
import shutil

WALK = 'tests/journeys/website-launch-walk.ts'
SEAMS = 'websiteSeams({ order: () => orderFile, seen: compared })'
CUT = '  // 6. the cards and their pictures'
END = '  // the second test goes on from the order'

with open(WALK) as f:
    walk = f.read()
for mark in (SEAMS, CUT, END):
    if mark not in walk:
        raise SystemExit('the launch walk has changed')
walk = walk.replace(SEAMS, f'hard({SEAMS})')
walk = walk.replace(CUT, '  const report = watch(s, w, client, rec);\n' + CUT)
walk = walk.replace(END, '  await report("approval");\n' + END)
LAST = '  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync('
if LAST not in walk:
    raise SystemExit('the launch walk has changed')
walk = walk.replace(LAST, '  await report("delivery");\n' + LAST)
walk = walk.replace('import fs from "node:fs";',
                    'import fs from "node:fs";\n'
                    'import { hard, watch } from "./proof-hard-seats";')
# the manager's ruling may let the build go on with no "match" filed: the
# walk then needs only that the comparison was made and the order moved on
ONCE = ('  expect(matched.map((m) => [m.verdict, m.picture]))\n'
        '    .toEqual([["match", owned.card.picture]]);')
if ONCE not in walk:
    raise SystemExit('the launch walk has changed')
walk = walk.replace(ONCE, '  expect(matched.length).toBeGreaterThan(0);\n'
                    '  say(`comparisons filed: '
                    '${matched.map((m) => m.verdict)}`);')
SEEN = '${compared[0]!.join(", ")}): match`'
if SEEN not in walk:
    raise SystemExit('the launch walk has changed')
walk = walk.replace(SEEN, '${compared[0]?.join(", ") ?? "-"}), then ruled`')
# a ruled build is built again: the client approves the newest version,
# as their page shows it, not the first
def edit(src, out, pairs):
    with open(src) as f:
        text = f.read()
    for a, b in pairs:
        if a not in text:
            raise SystemExit(f'{src} has changed')
        text = text.replace(a, b)
    with open(out, 'w') as f:
        f.write(text)


edit('tests/journeys/website-after.ts', 'tests/journeys/proof-hard-after.ts',
     [('const BUILT = 1;',
       'const BUILT = () => Number(process.env.PROOF_BUILT ?? 1);'),
      ('c.client, job, BUILT)', 'c.client, job, BUILT())'),
      ('version: BUILT,', 'version: BUILT(),')])
edit('tests/journeys/website-seats.ts',
     'tests/journeys/proof-hard-site.ts',
     [('"./website-after"', '"./proof-hard-after"')])
walk = walk.replace('"./website-seats"', '"./proof-hard-site"')
ASK = '  const ok = await s.approve(job as string);'
if ASK not in walk:
    raise SystemExit('the launch walk has changed')
walk = walk.replace(ASK, '  const built_ = readOrder(s.file()).records.filter(\n'
                    '    (r: any) => r.artifact === "website-build"\n'
                    '    && r.buildDir);\n'
                    '  process.env.PROOF_BUILT = String(built_.at(-1).version\n'
                    '    ?? built_.length);\n'
                    '  say(`builds filed: ${built_.length}; the client approves '
                    'version `\n    + process.env.PROOF_BUILT);\n' + ASK)
with open('tests/journeys/proof-hard-walk.ts', 'w') as f:
    f.write(walk)
shutil.copy('tools/lead/proof/website-hard-testkit.ts',
            'tests/journeys/proof-hard-seats.ts')
with open('tests/journeys/proof-hard.test.ts', 'w') as f:
    f.write('import { websiteLaunch } from "./proof-hard-walk";\n\n'
            'websiteLaunch("en");\n')
