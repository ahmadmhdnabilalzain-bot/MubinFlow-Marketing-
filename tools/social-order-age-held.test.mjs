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
  assert.equal(again.code, 'held');
  assert.equal(buys, 4, 'bought again by itself');
  // the row lies in the order's own folder, which the host reads
  const file = path.join(base, fs.readdirSync(base, { recursive: true })
    .find((f) => String(f).endsWith('held.json')));
  assert.doesNotMatch(file, /jobs/);
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = Array.isArray(rows) ? rows : rows.approvals;
  assert.equal(list.filter((r) => r.kind === 'held').length, 1);
  // the row released: one new try, not four
  fs.rmSync(file);
  await run();
  assert.equal(buys, 5);
});

test('held by the piece: a scene worded anew buys nothing', async () => {
  const { adultShot } = await import('./lib/adult-shot.mjs');
  const { AgeRefused } = await import('./lib/people-age.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'age-piece-'));
  let buys = 0;
  const ask = (scene) => assert.rejects(adultShot({ scene, people: true,
    dir, piece: 'p1 cover', read: async () => ({ under21: false }),
    rewrite: async () => 'again',
    shot: async () => {
      buys += 1;
      // the mark is on disk before the last way is bought
      if (buys === 4) {
        assert.ok(fs.readdirSync(path.join(dir, 'age'))
          .some((f) => f.startsWith('stopped-')));
      }
      throw new AgeRefused('x'); } }));
  await ask('a counter');
  await ask('a counter in other words');
  assert.equal(buys, 4);
  // a run cut after the row and before its mark still buys nothing
  for (const f of fs.readdirSync(path.join(dir, 'age'))) {
    if (f.startsWith('stopped-')) fs.rmSync(path.join(dir, 'age', f));
  }
  await ask('a counter');
  assert.equal(buys, 4);
});

test('a death after the last buy, before its row, buys nothing', async () => {
  const { adultShot } = await import('./lib/adult-shot.mjs');
  const { AgeRefused } = await import('./lib/people-age.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'age-cut-'));
  let buys = 0;
  const ask = () => assert.rejects(adultShot({ scene: 'a counter',
    people: true, dir, read: async () => ({ under21: false }),
    rewrite: async () => 'again',
    shot: async () => { buys += 1; throw new AgeRefused('x'); } }));
  await ask();
  // as the death leaves it: the last way armed, no row yet
  const age = path.join(dir, 'age');
  const mark = fs.readdirSync(age).find((f) => f.startsWith('stopped-'));
  fs.writeFileSync(path.join(age, mark), '{"state":"armed"}');
  fs.rmSync(path.join(dir, 'held.json'));
  await ask();
  assert.equal(buys, 4, 'bought with nobody told');
  assert.ok(fs.existsSync(path.join(dir, 'held.json')));
  // and the row then released buys exactly one
  fs.rmSync(path.join(dir, 'held.json'));
  await ask();
  assert.equal(buys, 5);
});
