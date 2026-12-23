// A paid picture with no answer is never bought again: its job is looked
// up, and with no job to look up it waits for a person. Stand-ins only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { inSlot, LOOKS_MAX, openCall, paidImage }
  from './lib/paid-job.mjs';
import { ENDPOINT, makeImage } from './lib/preview-image.mjs';
import { PNG } from './lib/preview-testkit.mjs';

const order = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(),
  'paid-')), 'order.json');
const JOB = { id: 'r-1', status: 's', result: 'r', cancel: 'c' };
const lost = (job) => Object.assign(new Error('fal: no answer came'),
  { chargeUnknown: true, job, endpoint: 'e', costUsd: 0.1 });
/** Seams that count: `buy` fails as told, then works. */
function seams(fail, found) {
  const n = { buy: 0, look: 0 };
  return { n,
    buy: async () => { n.buy += 1; if (fail && n.buy === 1) throw fail;
      return { png: 'new', costUsd: 0.1 }; },
    look: async (had) => { n.look += 1; return found(had, n.look); } };
}
const run = (file, s, slot = 'hero-draft') =>
  inSlot(file, slot, () => paidImage(s));

test('with a job id the job is looked up, not bought again', async () => {
  const file = order();
  const s = seams(lost(JOB), () => ({ png: 'found' }));
  await assert.rejects(run(file, s), /no answer came/);
  assert.deepEqual(await run(file, s), { png: 'found', costUsd: 0.1 });
  assert.deepEqual(s.n, { buy: 1, look: 1 });
  // settled: the next picture of the slot is a new purchase
  assert.equal((await run(file, s)).png, 'new');
});

test('a job still open is looked up, then filed for a person',
  async () => {
    const file = order();
    const s = seams(lost(JOB), () => ({ open: 'not ready' }));
    await assert.rejects(run(file, s), /no answer came/);
    for (let i = 1; i < LOOKS_MAX; i += 1) {
      await assert.rejects(run(file, s), (e) => openCall(e));
    }
    await assert.rejects(run(file, s), /filed for a person/);
    await assert.rejects(run(file, s), /filed for a person/);
    assert.deepEqual(s.n, { buy: 1, look: LOOKS_MAX });
  });

test('with no job id it waits for a person, and nothing is bought',
  async () => {
    const file = order();
    const s = seams(lost(null), () => assert.fail('nothing to look up'));
    await assert.rejects(run(file, s), /filed for a person/);
    await assert.rejects(run(file, s), /filed for a person/);
    assert.equal(s.n.buy, 1);
    const kept = JSON.parse(fs.readFileSync(path.join(path.dirname(file),
      'paid-pending.json'), 'utf8'));
    assert.match(kept['hero-draft'].why, /no answer came/);
    // another slot is its own
    assert.equal((await run(file, s, 'tile-final')).png, 'new');
  });

test('a job that ended with no picture and no charge is bought anew',
  async () => {
    const file = order();
    const s = seams(lost(JOB), () => ({ gone: true }));
    await assert.rejects(run(file, s));
    assert.equal((await run(file, s)).png, 'new');
    assert.deepEqual(s.n, { buy: 2, look: 1 });
  });

test('a refused look-up counts no look; an ordinary failure files none',
  async () => {
    const file = order();
    const s = seams(lost(JOB), () => { throw new Error('usage refused'); });
    await assert.rejects(run(file, s));
    for (let i = 0; i < 5; i += 1) {
      await assert.rejects(run(file, s), /usage refused/);
    }
    const t = seams(new Error('HTTP 422'), () => null);
    await assert.rejects(run(order(), t), /422/);
    assert.equal((await run(order(), t)).png, 'new');
  });

test('the real picture seam: a lost answer is looked up by its job, '
  + 'and nothing more is submitted', async () => {
  const file = order();
  const n = { run: 0, resume: 0 };
  const d = { check: { notes: [], sections: [] },
    run: async () => { n.run += 1; return { ok: false, chargeUnknown: true,
      job: JOB, message: 'fal: accepted as r-1, charge not known' }; },
    resume: async (_c, o) => { n.resume += 1;
      assert.deepEqual(o, { endpoint: ENDPOINT, job: JOB });
      return { ok: true, files: [PNG], id: 'r-1' }; } };
  const ask = () => inSlot(file, 'hero-draft', () => makeImage({
    prompt: 'a loaf', planId: 'p1', refs: [{ label: 'mark',
      bytes: PNG }] }, d));
  await assert.rejects(ask(), /accepted as r-1/);
  const got = await ask();
  assert.deepEqual([got.png.equals(PNG), got.costUsd > 0], [true, true]);
  assert.deepEqual(n, { run: 1, resume: 1 });
});
