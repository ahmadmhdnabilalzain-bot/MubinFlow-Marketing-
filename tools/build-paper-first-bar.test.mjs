// The sector comparison sends a site back to a paid build: what that build
// is judged on is read first, so nothing is bought that could not be read.
import './lib/open-hold-for-tests.mjs';
import { STAND_IN } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { barCompareStep } from './lib/sector-bar-step.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { openRows } from './lib/held-rows.mjs';
import { deps, judge, put, read, world }
  from './lib/sector-bar-step-testkit.mjs';

const rows = (w) => openRows(w.file, 'J1')
  .filter((r) => r.matter === 'build-paper');

/** A weaker site compared, the builder not connected; then `lose`. */
async function sentBack(lose) {
  const w = world();
  const picture = put(path.join(w.dir, 'preview.png'), 'approved');
  put(w.file, JSON.stringify({ ...read(w.file), keptPreviews: [
    { concept: 'c-1', image: picture, sha256: fileSha(picture) }] }));
  const told = [];
  const step = (maker, extra) => barCompareStep({ file: w.file,
    jobNumber: 'J1', maker, deps: deps(w, judge(0), extra) });
  const none = async () => ({ ok: false, code: 'not-connected',
    message: 'no builder' });
  await step(none);
  const buy = async (c) => { told.push(c.differences);
    return { ok: false, code: 'not-connected', message: 'no builder' }; };
  return { w, picture, told, step: () => lose.run(step, buy) };
}

test('the approved picture unreadable: no build is bought, one row',
  async () => {
    const t = await sentBack({ run: (step, buy) => step(buy) });
    fs.rmSync(t.picture);
    for (let n = 0; n < 3; n += 1) assert.equal((await t.step()).ok, false);
    assert.equal(t.told.length, 0);
    assert.equal(rows(t.w).length, 1);
    assert.match(rows(t.w)[0].why, /approved picture of c-1/);
    put(t.picture, 'approved');
    await t.step();
    assert.equal(t.told.length, 1);
    assert.deepEqual(rows(t.w), []);
  });

test('the references unreadable: no build is bought, one row', async () => {
  let gone = true;
  const t = await sentBack({ run: (step, buy) => step(buy,
    gone ? { frames: () => [] } : {}) });
  await t.step();
  assert.equal(t.told.length, 0);
  assert.match(rows(t.w)[0].why, /sheets of 0 reference/i);
  gone = false;
  await t.step();
  assert.equal(t.told.length, 1);
  assert.deepEqual(rows(t.w), []);
});
