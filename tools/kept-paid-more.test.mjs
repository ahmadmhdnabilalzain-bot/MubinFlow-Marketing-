// The other kept paid results: each, there and unreadable, buys nothing and
// names itself; read again, it goes on without buying.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { keptAsk } from './lib/bar-keep.mjs';
import { journaled } from './lib/call-journal.mjs';
import { answered, onePass } from './lib/people-answers.mjs';
import { makeReader } from './lib/people-read.mjs';
import { seatJson } from './lib/site-seat.mjs';
import { openRows } from './lib/held-rows.mjs';

const world = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kpm-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-1"}');
  return dir;
};
const rows = (dir) => openRows(path.join(dir, 'order.json'), 'J-1')
  .filter((r) => /unreadable: the /i.test(r.why));
const kept = (dir) => fs.readdirSync(dir, { recursive: true })
  .map((f) => path.join(dir, String(f)))
  .filter((f) => fs.statSync(f).isFile()
    && !/(order|held)\.json$/.test(f));

const readers = {
  'the reference answer': (dir, bought) => keptAsk(path.join(dir, 'k'),
    async () => { bought(); return { text: 'x' }; })({ task: 't' }),
  'the journalled answer': (dir, bought) => journaled(path.join(dir, 'j'),
    's', async () => { bought(); return { text: 'x' }; })({ task: 't' }),
  'the person answer': (dir, bought) => onePass(async () => {
    await answered(path.join(dir, 'a'), { task: 't' },
      async () => { bought(); return { text: 'x' }; });
    throw Object.assign(new Error('moved'), { moved: true });
  }).catch((e) => { if (e.unreadable) throw e; }),
  'the age reading': (dir, bought) => makeReader({ job: 'J-1', dir,
    ask: async () => { bought();
      return { text: '{"people":false,"under21":false}' }; } })(
    'a loaf of bread'),
  'the site seat answer': (dir, bought) => seatJson({ cacheDir: path.join(
    dir, 'c'), seat: async () => { bought(); return '{"a":1}'; } },
  { step: 's', system: 'x', task: 't', facts: {} }),
};

for (const [what, run] of Object.entries(readers)) {
  test(`${what} unreadable: nothing is bought again, one row`, async () => {
    const dir = world();
    let buys = 0;
    const go = async () => run(dir, () => { buys += 1; });
    await go();
    assert.equal(buys, 1);
    const files = kept(dir);
    assert.ok(files.length, 'something was kept');
    const bytes = files.map((f) => fs.readFileSync(f));
    for (const f of files) { fs.rmSync(f); fs.symlinkSync(f, f); }
    for (let n = 0; n < 2; n += 1) {
      await assert.rejects(go, /unreadable: the /);
    }
    assert.equal(buys, 1);
    assert.equal(rows(dir).length, 1);
    files.forEach((f, i) => { fs.rmSync(f); fs.writeFileSync(f, bytes[i]); });
    await go();
    assert.equal(buys, 1);
    assert.deepEqual(rows(dir), []);
  });
}
