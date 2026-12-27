// A cover the age look refuses every time ends held, with one row that the
// Account Manager is told of, and nothing is bought again by itself.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

const post = { kind: 'post', platform: 'instagram', day: '2026-12-24',
  picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.' } };

test('a cover refused every time: held, one row, no buy again', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'age-held-'));
  const jobsRoot = path.join(base, 'jobs');
  let buys = 0;
  const seams = socialSeams({ arabicGate: standInArabic, base, jobsRoot,
    platform: 'instagram', job: 'held',
    agents: { write: async () => [post], repair: async (_b, p) => p,
      revise: async () => post, seat: async () => SEAT_YES },
    pictures: async () => { buys += 1; return { bytes: standInPng(),
      standIn: true, underAge: true, why: 'under age' }; },
    motion: { refusal: async () => [] },
    briefOf: async () => ({ languages: ['en'], business: 'K',
      sector: 'cafe', goals: 'reach', tone: 'warm' }) });
  const run = () => seams.makePlan('c', 'o1', 1, '2026-12-21T08:00:00Z');
  const first = await run();
  assert.equal(first.ok, false);
  assert.equal(buys, 4);
  const again = await run();
  assert.equal(again.ok, false);
  assert.match(again.message, /held/);
  assert.equal(buys, 4, 'bought again by itself');
  const rows = JSON.parse(fs.readFileSync(path.join(jobsRoot, 'internal',
    'held', 'held.json'), 'utf8'));
  const list = Array.isArray(rows) ? rows : rows.approvals;
  assert.equal(list.filter((r) => r.kind === 'held').length, 1);
  // the row released: one new try, not four
  fs.rmSync(path.join(jobsRoot, 'internal', 'held', 'held.json'));
  await run();
  assert.equal(buys, 5);
});
