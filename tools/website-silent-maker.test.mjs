// A silent picture maker re-asks only itself: what a seat already answered
// is kept, so it is asked no more often than in a clean run.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openGate } from './lib/pre-make.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { makersFor, PICTURE_MAKERS } from './lib/website-makers.mjs';

const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const wordmark = 'docs/briefs/site-v3-client/brand/'
  + 'mubinflow-wordmark-ink.svg';

/** One picture step run until it is made, its image seam silent `mute`
 * times: every question a seat was asked, and the renders bought. */
async function asked(step, mute) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mute-web-'));
  const order = { records: [{ artifact: 'website-concept',
    files: ['c.json'] }], picks: [{ concept: 'c1' }], spend: null };
  const ctx = { order, jobNumber: 'J', file: path.join(dir, 'order.json') };
  const seats = [];
  const base = stepAsk(async () => ({ text: 'a prompt', costUsd: 0,
    callId: `call-${seats.length}` }));
  const ask = async (q) => { seats.push(`${q.step}@${q.model}`);
    return base(q); };
  let silent = mute, bought = 0;
  const image = async () => {
    if (silent-- > 0) {
      throw Object.assign(new Error('the maker did not answer'),
        { noAnswer: true });
    }
    bought += 1;
    return { png: Buffer.from('x'), costUsd: 0 };
  };
  const make = makersFor({ live: true, ask, image, read, wordmark,
    premake: openGate(), jobsRoot: dir, loop: config(false) })[step];
  for (let n = 0; n <= mute; n += 1) {
    try { await make(ctx); break; } catch (e) {
      if (!e.noAnswer) throw e;
    }
  }
  return { seats: seats.sort(), bought };
}

for (const step of PICTURE_MAKERS) {
  test(`${step}: a silent picture maker re-asks only itself`, async () => {
    const clean = await asked(step, 0);
    const mute = await asked(step, 5);
    assert.ok(clean.bought > 0);
    assert.equal(mute.bought, clean.bought);
    assert.deepEqual(mute.seats, clean.seats);
  });
}
