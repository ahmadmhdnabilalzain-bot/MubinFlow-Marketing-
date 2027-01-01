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
walk = walk.replace(END, '  await report();\n' + END)
walk = walk.replace('import fs from "node:fs";',
                    'import fs from "node:fs";\n'
                    'import { hard, watch } from "./proof-hard-seats";')
with open('tests/journeys/proof-hard-walk.ts', 'w') as f:
    f.write(walk)
shutil.copy('tools/lead/proof/website-hard-testkit.ts',
            'tests/journeys/proof-hard-seats.ts')
with open('tests/journeys/proof-hard.test.ts', 'w') as f:
    f.write('import { websiteLaunch } from "./proof-hard-walk";\n\n'
            'websiteLaunch("en");\n')
