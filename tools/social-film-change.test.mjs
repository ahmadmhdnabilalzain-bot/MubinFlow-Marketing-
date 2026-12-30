// A change or a repair of a video whose kept film cannot be read buys
// nothing: the piece waits, one row names the file, the others go on.
import { SEAT_YES } from './lib/seat-yes.mjs';
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { openRows } from './lib/held-rows.mjs';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const { rig, stub, act, piece } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');
const AT = '2026-12-21T08:00:00Z';
const film = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };
const reel = (picture) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture, caption: { en: 'Coffee, ready by nine.' },
  film });

const loop = (file) => { fs.rmSync(file); fs.symlinkSync(file, file); };
const half = (file) => fs.truncateSync(file,
  Math.floor(fs.statSync(file).size / 2));
const empty = (file) => fs.writeFileSync(file, '');

/** A made video; then `spoil` on the first kept file `which` names. */
async function broken(which = /^p1-voice-cast\.json$/, spoil = loop) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-'));
  const log = [];
  const asked = () => { log.push({ name: 'writer' });
    return reel('Another counter at noon'); };
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'gate',
    genPorts: async () => fakePorts(log),
    agents: { ...standInBriefSeats,
      write: async () => [reel('A counter')], seat: async () =>
      SEAT_YES, repair: async () => asked(), revise: async () => asked() },
    pictures: async () => { log.push({ name: 'picture' });
      return { bytes: standInPng(), standIn: false }; },
    motion: { refusal: async () => [], render: async () => ({ ok: false }) },
    describe: async () => ({ text: 'a film' }),
    briefOf: async () => ({ languages: ['en'], business: 'K',
      sector: 'cafe', goals: 'reach', tone: 'warm' }) });
  const p = (await seams.makePlan('c', 'o1', 1, AT)).pieces[0];
  const made = await seams.makeVideo('c', 'o1', p, p.script);
  const dir = path.join(base, 'pieces', 'c', 'o1');
  const name = fs.readdirSync(dir, { recursive: true }).map(String)
    .find((n) => which.test(n));
  assert.ok(name, `no kept file like ${which}`);
  spoil(path.join(dir, name));
  log.length = 0;
  return { seams, log, p: { ...p, ...made }, dir };
}

for (const [door, run] of [
  ['a change', (s, p) => s.revise('c', 'o1', p, 'another counter')],
  ['a repair', (s, p) => s.repair('c', 'o1', p, ['move it'])]]) {
  test(`${door} of a video with an unreadable kept film buys nothing`,
    async () => {
      const { seams, log, p } = await broken();
      const got = await run(seams, p);
      assert.deepEqual(log, []);
      assert.equal(got.film.unprepared, true);
      assert.match(got.film.error, /unreadable: the kept film file .*cast/);
      assert.deepEqual(got.files, p.files);
    });
}

test('the host holds that piece on one row and shows the others',
  async () => {
    const s = stub({}, { count: 3 });
    const r = rig(s);
    await r.tick();
    const held = 'unreadable: the kept film file /x/p1-voice-cast.json';
    s.ports.revise = async (_c, _o, p) => ({ ...p,
      film: { unprepared: true, error: held } });
    act(s, { kind: 'comment', piece: 'p1', text: 'warmer' });
    for (let n = 0; n < 4; n += 1) { r.hours(2); await r.tick(); }
    const rows = (await Promise.all(['p1', 'p2', 'p3'].map((id) => r.rec.get(
      'senior-queue', `demo-bakery/o1/${id}/held`)))).filter(Boolean);
    // one row, the piece's own, which can be answered: no second note
    assert.equal(rows.length, 0);
    const { pieces } = await r.state();
    assert.deepEqual(pieces[0].talkHeld.map((h) => h.matter),
      ['part-missing/p1']);
    assert.deepEqual(pieces[0].reasons, [held]);
    assert.equal(pieces[0].status, 'held');
    assert.deepEqual(pieces.slice(1).map((x) => x.status),
      [piece('p2'), piece('p3')].map(() => 'waiting'));
  });

const KINDS = [
  ['a half voice cast', /^p1-voice-cast\.json$/, half],
  ['a half paid answer', /^paid\/[0-9a-f]{24}\.json$/, half],
  ['a half record of what was bought', /^paid\/bought-p1\.json$/, half],
  ['a half calls ledger', /^p1-paid-calls\.json$/, half],
  ['an emptied speaker picture', /^p1-speaker\.png$/, empty],
  ['an emptied cover', /^p1-shot-.*\.png$/, empty],
  ['an emptied film', /^p1\.mp4$/, empty],
  ['an emptied paid file', /^paid\/[0-9a-f]{24}\.bin$/, empty],
  ['a half paid file', /^paid\/[0-9a-f]{24}\.bin$/, half],
];
for (const [what, which, spoil] of KINDS) {
  test(`a change over ${what} buys nothing`, async () => {
    const { seams, log, p } = await broken(which, spoil);
    const got = await seams.revise('c', 'o1', p, 'another counter');
    assert.deepEqual(log.map((l) => l.name), []);
    assert.equal(got.film.unprepared, true);
    assert.match(got.film.error, /unreadable: /);
  });
}

test('a make over a half voice cast buys nothing either', async () => {
  const { seams, log, p } = await broken(/^p1-voice-cast\.json$/, half);
  const got = await seams.makeVideo('c', 'o1', p, p.script);
  assert.deepEqual(log.map((l) => l.name), []);
  assert.equal(got.film.unprepared, true);
});

test('a half piece record is one row, never a raw fault', async () => {
  const { seams, log, p, dir } = await broken(/^p1\.json$/, half);
  for (const run of [() => seams.revise('c', 'o1', p, 'another'),
    () => seams.repair('c', 'o1', p, ['move it'])]) {
    const got = await run().catch((e) => ({ threw: e.message }));
    assert.doesNotMatch(got.threw ?? got.film.error, /^Unexpected|SyntaxErr/);
    assert.match(got.threw ?? got.film.error, /unreadable: the kept /);
  }
  assert.deepEqual(log, []);
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'held.json'),
    'utf8'));
  assert.equal((rows.approvals ?? rows).length, 1);
});

test('the held change has its row, gone once the file reads', async () => {
  const { seams, p, dir } = await broken(/^p1-voice-cast\.json$/, (f) => {
    fs.renameSync(f, `${f}.away`);
    fs.symlinkSync(f, f);
  });
  const got = await seams.revise('c', 'o1', p, 'another counter');
  const [row] = got.film.rows;
  assert.equal(row.matter, 'social-kept:p1');
  assert.equal(row.order, 'gate');
  assert.match(row.why, /p1-voice-cast\.json/);
  const kept = () => openRows(path.join(dir, 'order.json'), 'gate');
  assert.equal(kept().length, 1);
  await seams.release('c', 'o1', { matter: row.matter, words: 'Go.',
    by: 'account-manager' });
  assert.equal(kept().length, 0);
  // still broken: the next change files it again, and buys nothing
  await seams.revise('c', 'o1', p, 'another counter');
  assert.equal(kept().length, 1);
  const file = path.join(dir, 'p1-voice-cast.json');
  fs.rmSync(file);
  fs.renameSync(`${file}.away`, file);
  const done = await seams.revise('c', 'o1', p, 'another counter');
  assert.equal(done.film?.unprepared, undefined);
  assert.equal(kept().length, 0);
});
