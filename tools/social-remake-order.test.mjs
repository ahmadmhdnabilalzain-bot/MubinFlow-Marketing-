// A lost voice or shot on the real order (the owner's own, one piece at
// a time): the piece has its one row from the start, the video job never
// reads done, and either row's goOn buys that part once and delivers.
import './lib/own-site-live.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { ownSite } from './lib/own-site.mjs';
import { paidCall } from './lib/paid-call.mjs';
import { sending } from './lib/paid-mark.mjs';
import { paidJobsDir } from './lib/paid-jobs.mjs';
import { placeNow } from './lib/paid-place.mjs';

const { OWN, openOwnOrder, ownProfile } = await import(
  './lib/social-own-order.mjs');
const { openRun } = await import('./lib/social-run.mjs');
const { standIns } = await import('./lib/social-rehearsal-standins.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { releasePiece } = await import('./lib/social-held.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const { marketingAnswerAlarm } = await import(
  '../packages/marketing/src/marketing/services/figures-learning.ts');
const { client: C } = OWN;

/** The film's doors, voice and shots through the real paid door; the
 * seller loses the answer of `lose` once. */
function doors(fakes, seller, sent, counted) {
  const base = { ...fakes.film,
    music: async () => ({ bytes: Buffer.from('mp3'), costUsd: 0.1 }),
    mix: async () => {},
    // the same film gives the same last frame, as a real reading does
    lastFrame: async (_f, out) => fs.writeFileSync(out, standInPng()) };
  // the finish doors of this host: each may be lost once, like a send
  for (const [port, part, got] of [['effects', 'sound effects', []],
    ['captions', 'captions', { words: 6, captions: 2, files: [] }]]) {
    base[port] = async () => {
      sent.push(part);
      if (seller.lose === part) {
        seller.lose = null;
        throw new Error(`${part} lost`);
      }
      return got;
    };
  }
  const d = { ...base };
  // the finish doors are this host's own, not paid sends
  for (const name of ['speech', 'shot', 'music']) {
    const real = base[name];
    d[name] = async (a) => {
      const what = `${name} ${a.shot ?? ''}`.trim();
      let got;
      const out = await paidCall({ jobs: paidJobsDir(), kind: 'json',
        key: createHash('sha256').update(`${placeNow()} ${what}`)
          .digest('hex'),
        piece: placeNow(), how: { by: 'answer' },
        look: async () => ({ state: 'unknown' }),
        send: async () => {
          sending();
          sent.push(what);
          if (seller.lose === what) {
            seller.lose = null;
            return { state: 'lost', why: 'answer lost',
              no: { message: 'answer lost' } };
          }
          got = await real(a);
          return { done: [Buffer.from(JSON.stringify(
            got.bytes.toString('base64')))] };
        } });
      if (out.state !== 'done') {
        throw new Error(out.no?.message ?? out.why ?? out.state);
      }
      return { costUsd: got?.costUsd ?? 0, bytes: Buffer.from(JSON.parse(
        String(Buffer.from(out.files[0]))), 'base64') };
    };
  }
  // `counted`: as the real ports; else the film's own count of asks too
  return { ...d, counted };
}

/** The order driven until its film is held. */
async function held(lose, counted, score) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-o-'));
  process.env.MARKETING_PAID_JOBS = path.join(folder, 'paid');
  const { fileRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const records = fileRecords(path.join(folder, 'records'));
  await openOwnOrder(records, ['en']);
  // the run teaches a copy of our profile, never the filed one
  const profile = path.join(folder, 'profile.json');
  fs.copyFileSync(new URL(`../${ownSite()}/client-profile.json`,
    import.meta.url), profile);
  const fakes = standIns();
  // the writer asks a score for its film
  const write = fakes.agents.write;
  if (score) fakes.agents.write = async (...a) => (await write(...a)).map(
    (p) => (p.film ? { ...p, film: { ...p.film, captions: true, score: {
      prompt: 'A calm oud, unhurried' } } } : p));
  const seller = { lose };
  const sent = [];
  let now = Date.parse('2026-12-23T06:00:00Z');
  const run = await openRun({ records, folder, say: () => {},
    clock: () => now, wiring: { model: 'stand-in', agents: fakes.agents,
      profile: ownProfile(records, profile),
      pictures: fakes.pictures, motion: fakes.motion,
      genPorts: async () => doors(fakes, seller, sent, counted),
      describe: fakes.describe, arabicGate: standInArabic,
      catalogue: 'CATALOGUE', designer: fakes.designer,
      talkAsk: fakes.talkAsk } });
  const tick = async () => { now += 60_000; await run.tick(); };
  const answer = async () => {
    for (const p of (await run.state())?.pieces ?? []) {
      const kind = p.scripting?.status === 'open' ? 'script-approve'
        : p.status === 'waiting' ? 'approve' : null;
      if (kind) return run.act({ piece: p.id, kind });
    }
  };
  const film = async () => (await run.state())?.pieces.find(
    (p) => p.form === 'cinematic');
  for (let i = 0; i < 40; i += 1) {
    await tick();
    const f = await film();
    if (f?.status === 'held' && f.scripting?.made) break;
    await answer();
  }
  const rows = async () => {
    const l = await run.alarms.list(C, 'alarm');
    return l.records.map((x) => x.record).filter((x) => !x.closedAt);
  };
  const jobs = path.join(folder, 'jobs');
  const doorRows = () => fs.readdirSync(jobs, { recursive: true })
    .map(String).filter((f) => path.basename(f) === 'held.json')
    .flatMap((f) => {
      const dir = path.join(jobs, path.dirname(f));
      return openRows(path.join(dir, 'order.json'), path.basename(dir))
        .filter((r) => r.matter.startsWith('paid:'))
        .map((r) => ({ ...r, dir }));
    });
  // the film piece's own video job
  const video = async () => (await records.list('job-state', C)).find(
    (x) => x.key.includes(`${OWN.order}:video:p3:`))?.value;
  return { run, tick, answer, film, rows, doorRows, video, sent, now:
    () => new Date(now).toISOString() };
}

const count = (sent, what) => sent.filter((x) => x === what).length;

/** After the answer: that part once more, delivered, no row left. */
async function finishes(t, lose, before) {
  await t.tick();
  assert.equal(count(t.sent, lose), before + 1);
  assert.equal((await t.film()).files[0].endsWith('.mp4'), true);
  for (let i = 0; i < 40 && !(await t.run.state()).delivered; i += 1) {
    await t.answer();
    await t.tick();
  }
  assert.equal((await t.run.state()).delivered, true);
  assert.equal(count(t.sent, lose), before + 1);
  assert.deepEqual([await t.rows(), t.doorRows()], [[], []]);
  assert.notEqual((await t.video())?.state, 'held');
}

for (const [lose, counted] of [['speech', true], ['shot s1', true],
  ['shot s2', true], ['speech', false], ['shot s2', false]]) {
  const name = `${lose}${counted ? '' : ' (film counts too)'} lost`;
  test(`${name}: one piece row, the job not done`, async () => {
    const t = await held(lose, counted);
    assert.equal((await t.film()).status, 'held');
    for (let i = 0; i < 4; i += 1) await t.tick();
    const rows = await t.rows();
    assert.deepEqual(rows.map((x) => x.subject.includes('part-missing/')),
      [true]);
    assert.equal((await t.video()).state, 'held');
  });

  // the real ports count their own sends; a film that counts its asks
  // too is refused before the door, and shows only the row and the job
  if (!counted) continue;
  test(`${name}: goOn on the piece row`, async () => {
    const t = await held(lose, counted);
    const before = count(t.sent, lose);
    const [row] = await t.rows();
    assert.deepEqual(await marketingAnswerAlarm(t.run.alarms, C,
      'talk-held', row.subject, t.now(), 'account-manager',
      { kind: 'action', words: 'Make the film again.', goOn: true }),
    { ok: true });
    await finishes(t, lose, before);
  });

  test(`${name}: the door's row answered`, async () => {
    const t = await held(lose, counted);
    const before = count(t.sent, lose);
    const [row] = t.doorRows();
    await releasePiece(row.dir, row.order, { matter: row.matter,
      words: 'Buy it again.', by: 'account-manager' });
    await finishes(t, lose, before);
  });
}

// a finish is run again each time the film is put together: only the
// paid parts must be bought no more than they were
const paid = (sent) => sent.filter((x) => !['sound effects', 'captions']
  .includes(x));

for (const part of ['music', 'sound effects', 'captions']) {
  test(`${part} lost: the film waits on its row, never handed in`,
    async () => {
      const t = await held(part, true, true);
      for (let i = 0; i < 6; i += 1) {
        await t.answer();
        await t.tick();
      }
      assert.deepEqual([(await t.film()).status,
        (await t.run.state()).delivered], ['held', undefined]);
      assert.deepEqual((await t.film()).film.missing, [part]);
      assert.equal((await t.rows()).length, 1);
    });

  for (const [how, say] of [['goOn', { goOn: true }],
    ['settled', { settled: true }]]) {
    test(`${part} lost, ${how}`, async () => {
      const t = await held(part, true, true);
      const had = count(t.sent, part);
      const rest = paid(t.sent).filter((x) => x !== part).length;
      const [row] = await t.rows();
      await marketingAnswerAlarm(t.run.alarms, C, 'talk-held', row.subject,
        t.now(), 'account-manager', { kind: 'action',
          words: 'Internal: it can wait.', ...say });
      for (let i = 0; i < 40 && !(await t.run.state()).delivered; i += 1) {
        await t.tick();
        await t.answer();
      }
      const rec = await t.run.state();
      assert.equal(rec.delivered, true);
      // the part once more on goOn, not at all on settled; nothing else
      assert.equal(count(t.sent, part), had + (how === 'goOn' ? 1 : 0));
      assert.equal(paid(t.sent).filter((x) => x !== part).length, rest);
      assert.deepEqual([await t.rows(), t.doorRows()], [[], []]);
      const gone = (rec.notMade ?? []).map((x) => [x.id, x.part]);
      assert.deepEqual(gone, how === 'goOn' ? [] : [['p3', part]]);
    });
  }
}
