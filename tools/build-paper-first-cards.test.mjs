// The card steps ask their seats only after every paper of the order has
// been read: one gone, no seat is asked and one row says which.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCardStep } from './lib/card-steps.mjs';
import { openRows } from './lib/held-rows.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const paper = {
  'client brief': (o) => o.records[0].files[0],
  intake: (o) => o.intake.file,
};

for (const [what, of] of Object.entries(paper)) {
  test(`the ${what} gone: no seat is asked, one row`, async () => {
    const file = cardOrder({ jobNumber: 'job-1' });
    const at = of(read(file));
    const bytes = fs.readFileSync(at);
    const { deps, calls } = standInDeps(file);
    fs.rmSync(at);
    const step = () => runCardStep('concept-cards', { file, deps,
      jobNumber: 'job-1' });
    for (let n = 0; n < 2; n += 1) assert.equal((await step()).ok, false);
    assert.deepEqual(calls, []);
    const rows = openRows(file, 'job-1');
    assert.equal(rows.length, 1);
    assert.match(rows[0].why, new RegExp(what));
    fs.writeFileSync(at, bytes);
    const done = await step();
    assert.equal(done.ok, true, done.message);
    assert.deepEqual(openRows(file, 'job-1'), []);
  });
}
