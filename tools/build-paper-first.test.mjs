// What a paid build needs is read before it is bought: the approved
// picture unreadable, nothing is bought and one row says so; put back,
// the next run buys exactly once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { REPAIRS } from './lib/build-match-step.mjs';
import { openRows } from './lib/held-rows.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';
import { config as premakeConfig } from './lib/pre-make.mjs';
import { guidelinesOf } from './lib/website-steps.mjs';
import { builder, put, read, run, seat, world }
  from './lib/build-match-testkit.mjs';

const picture = (w) => path.join(w.dir, 'preview.png');
const rows = (w) => openRows(w.file, 'J1')
  .filter((r) => r.matter === 'build-paper');
const away = {
  removed: (f) => fs.rmSync(f),
  emptied: (f) => fs.writeFileSync(f, ''),
  changed: (f) => fs.writeFileSync(f, 'another'),
};

/** A builder that stops at call `n`: not connected, nothing built. */
function until(w, told, n) {
  const b = builder(w, told);
  return { ...b, maker: async (ctx) => (told.length + 1 < n
    ? b.maker(ctx) : { ok: false, code: 'not-connected',
      message: 'no builder' }) };
}

for (const [how, lose] of Object.entries(away)) {
  for (const [what, stop] of [['a repair', 1], ['the ruled build',
    REPAIRS + 1]]) {
    test(`${how} before ${what}: nothing is bought, one row`, async () => {
      const w = world();
      const [asked, told] = [[], []];
      const deps = { ask: seat(['differs'], asked) };
      await run(w, deps, until(w, told, stop));
      const [had, calls] = [told.length, asked.length];
      lose(picture(w));
      for (let n = 0; n < 3; n += 1) {
        const r = await run(w, deps, builder(w, told));
        assert.equal(r.ok, false);
      }
      assert.deepEqual([told.length, asked.length], [had, calls]);
      const [row, ...more] = rows(w);
      assert.equal(more.length, 0);
      assert.match(row.why, /approved picture of c-1 .*preview\.png/);
      assert.match(row.why, /put it back and release/i);
      assert.equal(row.to, 'account-manager');
      put(picture(w), 'approved');
      await run(w, deps, until(w, told, had + 2));
      assert.equal(told.length, had + 1);
      assert.deepEqual(rows(w), []);
    });
  }
}

test('a built page that cannot be read stops the buy the same way',
  async () => {
    const w = world();
    const told = [];
    const deps = { ask: seat(['differs']) };
    await run(w, deps, until(w, told, 1));
    fs.rmSync(path.join(w.dir, 'build', 'index.html'));
    await run(w, deps, builder(w, told));
    assert.equal(told.length, 0);
    assert.match(rows(w)[0].why, /built page .*index\.html/);
  });

test('the hero picture unreadable: the maker asks no seat', async () => {
  const gone = 'no-such-folder/hero.png';
  const w = world({ records: [{ artifact: 'website-concept-pictures',
    files: [gone] }] });
  const asked = [];
  const make = buildMaker({ live: true, ask: async (q) => asked.push(q) });
  const r = await make({ file: w.file, order: read(w.file),
    jobNumber: 'J1', guidelines: guidelinesOf(premakeConfig()) });
  assert.equal(r.ok, false);
  assert.equal(r.code, 'not-connected');
  assert.match(rows(w)[0].why, /hero picture .*hero\.png/i);
  assert.deepEqual(asked, []);
});
