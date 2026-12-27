"""Makes the 40-day website test from the launch walk of this tree: its
first five steps as they stand, then the forty days."""

WALK = 'tests/journeys/website-launch-walk.ts'
OUT = 'tests/journeys/proof-40.test.ts'
SEAMS = 'websiteSeams({ order: () => orderFile, seen: compared })'
CUT = '  // 6. the cards and their pictures'

with open(WALK) as f:
    walk = f.read()
if CUT not in walk or SEAMS not in walk:
    raise SystemExit('the launch walk has changed')
head = walk[:walk.index(CUT)]
head = head.replace(SEAMS, f'planted({SEAMS})')
head = head.replace('import { describe, expect, it } from "vitest";',
                    'import { expect, it } from "vitest";\n'
                    'import { fortyDays, planted } from "./proof-days";')
tail = '''  await fortyDays({ w, s, client, job: job as string, rec });
};

it("40 days with a silent seat", async () => {
  await walk("en")();
}, 3_000_000);
'''
with open(OUT, 'w') as f:
    f.write(head + tail)
