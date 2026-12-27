// A run that dies after the picture's answer and before it is on file: a
// new process collects the same take, under the record its writer filed,
// and sends nothing new. Real preview runs through the real paid door,
// over a stand-in provider.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openRows } from './lib/held-rows.mjs';
import { jobDir } from './lib/usage.mjs';
import { out, run, sent, tmp } from './lib/preview-kill-kit.mjs';

for (const [kind, file] of [['concept', 'make-1.png'],
  ['card', 'c1-picture-1.png']]) {
  test(`${kind}: killed between answer and filing, then collected`,
    async () => {
      const dir = tmp();
      process.env.DIE_AT = file;
      const first = await run(kind, dir, 'door-pass');
      delete process.env.DIE_AT;
      assert.equal(first.status, 9, first.err);
      assert.equal(sent(dir), 1);
      const next = await run(kind, dir, 'door-pass');
      assert.equal(next.status, 0, next.err);
      assert.equal(sent(dir), 1, 'nothing sent again');
      assert.equal(out(dir).outcome, 'passed',
        JSON.stringify(out(dir)));
    });
}

// the take is on the ledger and the door has not been reached: the rerun
// makes that one send, under the record its writer filed
for (const kind of ['concept', 'card']) {
  test(`${kind}: killed before the send, sent once by the rerun`,
    async () => {
      const dir = tmp();
      process.env.DIE_AT = 'paid-jobs';
      const first = await run(kind, dir, 'door-pass');
      delete process.env.DIE_AT;
      assert.equal(first.status, 9, first.err);
      assert.equal(sent(dir) ?? 0, 0);
      const next = await run(kind, dir, 'door-pass');
      assert.equal(next.status, 0, next.err);
      assert.equal(out(dir).outcome, 'passed',
        JSON.stringify(out(dir)));
      assert.equal(sent(dir), 1);
    });
}

test('a record that no longer fits its words is refused, with a row',
  async () => {
    const dir = tmp();
    process.env.DIE_AT = 'paid-jobs';
    await run('concept', dir, 'door-pass');
    delete process.env.DIE_AT;
    const at = path.join(dir, 'concept-preview', 'council-1');
    const file = path.join(at, 'pictures-council-1.json');
    const paid = JSON.parse(fs.readFileSync(file, 'utf8'));
    paid.pictures[0].record.promptSha = 'x';
    fs.writeFileSync(file, JSON.stringify(paid));
    await run('concept', dir, 'door-pass');
    assert.equal(sent(dir) ?? 0, 0);
    assert.equal(out(dir).outcome, 'held');
    assert.match(out(dir).reasons.join(), /no written record/);
    process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
    const rows = openRows(path.join(dir, 'order.json'), 'INT-test')
      .concat(openRows(path.join(jobDir(process.env.MF_JOBS_ROOT,
        'INT-test'), 'order.json'), 'INT-test'))
      .filter((r, n, all) => all.findIndex((x) => x.matter
        === r.matter) === n);
    // one cause, one row
    assert.deepEqual(rows.map((r) => r.matter.split(':')[0]),
      ['paid'], JSON.stringify(rows));
    assert.match(rows[0].why, /no written record/);
  });
