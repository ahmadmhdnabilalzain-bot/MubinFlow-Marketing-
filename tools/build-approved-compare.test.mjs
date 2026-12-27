// The approved words at the comparison itself: a page that does not show
// them goes back to the builder like any other fault, though the seat calls
// it a match, and only then holds; a page that cannot be read holds. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { REPAIRS } from './lib/build-match-step.mjs';
import { unseenIn } from './lib/seen-text.mjs';
import { builder, page, put, read, run, seat, world }
  from './lib/build-match-testkit.mjs';

const HEAD = 'Fresh bread at 7';

function approved() {
  const w = world();
  const doc = put(path.join(w.dir, 'preview.json'), JSON.stringify({ body: {
    previews: [{ concept: 'c-1', headline: HEAD }] } }));
  const order = read(w.file);
  order.records.push({ artifact: 'concept-preview', files: [doc] });
  fs.writeFileSync(w.file, JSON.stringify(order));
  return w;
}
/** The testkit's builder, its page saying `shows(n)` on build n. */
function saying(w, told, shows) {
  const b = builder(w, told);
  return { ...b, maker: async (ctx) => {
    const made = await b.maker(ctx);
    put(path.join(w.dir, 'build', 'index.html'), page(shows(told.length + 1)));
    return made;
  } };
}
const rows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held');

test('a missing word is a finding the builder repairs, no hold', async () => {
  const w = approved();
  const told = [];
  const r = await run(w, { ask: seat(['match']), seen: unseenIn },
    saying(w, told, () => HEAD));
  assert.equal(r.ok, true, r.message);
  assert.equal(told.length, 1);
  assert.match(told[0], /"Fresh bread at 7" are not seen on the built page/);
  assert.equal(read(w.file).buildMatch[0].verdict, 'differs');
  assert.equal(rows(w).length, 0, JSON.stringify(rows(w)));
});

test('never repaired: held after the repairs, not on the first look',
  async () => {
    const w = approved();
    const told = [];
    const r = await run(w, { ask: seat(['match']), seen: unseenIn },
      saying(w, told, (n) => `Warm bread ${n}`));
    assert.equal(r.ok, false);
    assert.ok(told.length >= REPAIRS, `${told.length} repairs`);
    assert.match(r.message, /Fresh bread at 7/);
    const looks = read(w.file).buildMatch ?? [];
    assert.ok(looks.length
      && looks.every((m) => m.verdict === 'differs'));
  });

test('a page that cannot be read: cannot say, no seat paid, then told',
  async () => {
    const w = approved();
    const asked = [];
    const seen = async () => { throw new Error('no browser'); };
    const deps = { ask: seat(['match'], asked), seen };
    let r;
    for (let i = 0; i < 4; i += 1) r = await run(w, deps);
    assert.equal(r.ok, false);
    assert.match(r.message, /cannot say whether the approved words/);
    assert.equal(asked.length, 0);
    assert.equal(read(w.file).buildMatch, undefined);
    assert.ok(read(w.file).buildMatchTold);
  });

test('no headline on file: cannot say, one row at once, no seat paid',
  async () => {
    const w = world();
    const order = read(w.file);
    fs.writeFileSync(w.file, JSON.stringify({ ...order, records: order.records
      .filter((r) => r.artifact !== 'concept-preview') }));
    const asked = [];
    const r = await run(w, { ask: seat(['match'], asked) });
    assert.equal(r.ok, false);
    assert.match(r.message, /cannot say whether the approved words/);
    await run(w, { ask: seat(['match'], asked) });
    assert.equal(rows(w).length, 1, JSON.stringify(rows(w)));
    assert.equal(asked.length, 0);
    assert.equal(read(w.file).buildMatchTries, undefined);
    // the headline filed: the row goes and the page is compared
    fs.writeFileSync(w.file, JSON.stringify({ ...read(w.file),
      records: order.records }));
    assert.equal((await run(w, { ask: seat(['match']) })).ok, true);
    assert.equal(rows(w).length, 0, JSON.stringify(rows(w)));
  });
