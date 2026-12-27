// A picture its maker never delivered has no art to draw over: making it
// again asks the maker again. A picture that is there is drawn over, free.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const post = () => ({ kind: 'static', platform: 'instagram',
  day: '2026-12-28', picture: 'A counter',
  caption: { en: 'Coffee, ready by nine.' } });

test('a silent picture is asked of the maker again', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-s-'));
  process.env.MARKETING_PAID_JOBS = path.join(base, 'paid');
  let silent = true;
  let asked = 0;
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'gate',
    agents: { write: async () => [post()], seat: async () => SEAT_YES },
    pictures: async () => {
      asked += 1;
      return { bytes: standInPng(), standIn: silent };
    },
    briefOf: async () => ({ languages: ['en'], business: 'K',
      sector: 'cafe', goals: 'reach', tone: 'warm' }) });
  const p = (await seams.makePlan('c', 'o1', 1,
    '2026-12-21T08:00:00Z')).pieces[0];
  assert.equal(p.standIn, true);
  silent = false;
  const before = asked;
  const made = await seams.remake('c', 'o1', p);
  assert.equal(made.standIn, false);
  assert.equal(made.files.length > 0, true);
  assert.equal(asked - before, 1);
  // made: drawing it again buys nothing
  const again = await seams.remake('c', 'o1', made);
  assert.equal(asked - before, 1);
  assert.equal(again.files.length > 0, true);
});
