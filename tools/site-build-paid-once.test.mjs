// A paid draft of the whole-site build is kept the moment it arrives: a
// review that fails after it never buys the same draft again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loopAsk } from './lib/site-build/step.mjs';
import { seatDesign } from './lib/site-build/seat-run.mjs';
import { workCache } from './lib/site-build/work-cache.mjs';
import { seatJson } from './lib/site-seat.mjs';
import { pool } from './lib/site-build/gates.mjs';
import { languageChanges } from './lib/site-legal-language.mjs';
import { config, emptyReview } from './lib/gen-loop-testkit.mjs';
import { stepOf } from './lib/gen-loop-fake.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-once-'));
const unit = { unit: 'page-home', task: 'Answer {"a":1}.',
  check: () => [] };

test('a review that fails does not lose the paid draft', async () => {
  const cache = workCache(path.join(dir, 'site-work'));
  let drafts = 0;
  let broken = true;
  const ask = async (c) => {
    if (stepOf(c.system) === 'draft') {
      drafts += 1;
      return { text: '{"a":1}', costUsd: 1, model: c.model };
    }
    if (broken) throw new Error('the review seat did not answer');
    return emptyReview(c);
  };
  const run = () => seatDesign(unit, { cache, ask: loopAsk({ jobNumber:
    'J-1', order: {} }, { ask, jobsRoot: dir, loop: config(false) }) });
  await assert.rejects(run(), /did not answer/);
  broken = false;
  const r = await run();
  assert.deepEqual(r.json, { a: 1 });
  assert.equal(drafts, 1);
});

test('a website-copy seat keeps its draft the same way', async () => {
  let drafts = 0;
  let broken = true;
  const ask = async (c) => {
    if (stepOf(c.system) === 'draft') {
      drafts += 1;
      return { text: '{"a":1}', costUsd: 1, model: c.model };
    }
    if (broken) throw new Error('the review seat did not answer');
    return emptyReview(c);
  };
  const ctx = { ask, loop: config(false), jobNumber: 'J-2', order: {},
    jobsRoot: dir, cacheDir: path.join(dir, 'site-copy') };
  const spec = { step: 'home-en', role: 'copywriter', system: 's',
    task: 't', facts: {} };
  await assert.rejects(seatJson(ctx, spec), /did not answer/);
  broken = false;
  assert.deepEqual(await seatJson(ctx, spec), { a: 1 });
  assert.equal(drafts, 1);
  // the answer is filed, the draft held for it is gone
  assert.deepEqual(fs.readdirSync(ctx.cacheDir).filter((f) =>
    f.endsWith('.draft')), []);
});

test('one refused legal seat waits for the others, so none is rebought',
  async () => {
    let kept = 0;
    const seat = async ({ step }) => {
      if (step.startsWith('legal-language-terms')) throw new Error('down');
      await new Promise((r) => setTimeout(r, 40));
      kept += 1;
      return '{"changes":[]}';
    };
    const ctx = { seat, cacheDir: path.join(dir, 'legal') };
    const f = { legal: { terms: { ar: 'نص أول.' },
      privacy: { ar: 'نص ثان.' } } };
    await assert.rejects(languageChanges(ctx, f), /down/);
    assert.equal(kept, 1);
  });

test('a pool of paid seats waits for the others when one fails', async () => {
  let kept = 0;
  await assert.rejects(pool([1, 2, 3], 3, async (n) => {
    if (n === 1) throw new Error('seat down');
    await new Promise((r) => setTimeout(r, 40));
    kept += 1;
  }), /seat down/);
  assert.equal(kept, 2);
});
