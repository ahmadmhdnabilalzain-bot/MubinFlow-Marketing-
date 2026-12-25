// A change taken up again after a stop buys no second picture, whether
// the change touched the words alone or the picture too.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './lib/social-approved-seams.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { standInArabic } from './lib/social-arabic.mjs';

async function order(revise) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-'));
  const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
    picture: 'Loaves on a marble counter in morning light',
    caption: { en: 'Bread from our oven.' } };
  let bought = 0;
  const seams = socialSeams({ base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: 'INT-social-resume',
    arabicGate: standInArabic, catalogue: 'CAT',
    agents: { write: async () => [post], seat: async () => SEAT_YES,
      repair: async (_b, w) => w, revise },
    pictures: async () => { bought += 1;
      return { bytes: standInPng(), standIn: false }; },
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
  const set = await seams.makeSet('c', 'o-resume', 1,
    '2026-12-21T08:00:00Z');
  assert.equal(set.ok, true, set.message);
  return { seams, p: set.pieces[0], count: () => bought,
    done: () => fs.rmSync(base, { recursive: true, force: true }) };
}

for (const [name, change, extra] of [
  ['the words', { caption: { en: 'Warm bread, early.' } }, 0],
  ['the picture', { picture: 'A tray of loaves by the oven door' }, 1]]) {
  test(`a change of ${name} taken up again pays ${extra} once`, async () => {
    const o = await order(async (_b, w) => ({ ...w, ...change }));
    await o.seams.revise('c', 'o-resume', o.p, 'warmer, please');
    await o.seams.revise('c', 'o-resume', o.p, 'warmer, please');
    assert.equal(o.count(), 1 + extra);
    o.done();
  });
}
