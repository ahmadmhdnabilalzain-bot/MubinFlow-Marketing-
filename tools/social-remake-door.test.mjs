// A film refused at the paid door has one way out: either row's answer
// (the piece's or the door's) buys the refused part once, and no row is
// left. The real paid-call; only the seller is stood in.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { openRows } from './lib/held-rows.mjs';
import { paidCall } from './lib/paid-call.mjs';
import { standInBriefSeats } from './lib/social-video-brief-standin.mjs';
import { paidJobsDir } from './lib/paid-jobs.mjs';
import { placeNow } from './lib/paid-place.mjs';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { releasePiece } = await import('./lib/social-held.mjs');
const { jobDir } = await import('./lib/social-pictures.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const film = { ...SPOKEN, shots: [...SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })), { scene: 'The door opens on the street', seconds: 4 }] };
const reel = () => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture: 'A counter',
  caption: { en: 'Coffee, ready by nine.' }, film });

/** The fake doors, each paid send of a shot or a voice through the real
 * paid door; `seller.refuses` says what the seller turns down. */
function doors(seller, sent) {
  const d = fakePorts([]);
  for (const name of ['speech', 'shot']) {
    const real = d[name];
    d[name] = async (a) => {
      const what = `${name} ${a.shot ?? ''}`.trim();
      let got;
      const key = createHash('sha256').update(`${placeNow()} ${what}`)
        .digest('hex');
      const out = await paidCall({ jobs: paidJobsDir(), key,
        piece: placeNow(), kind: 'json', how: { by: 'answer' },
        // a failed job is accepted, then fails when it is looked for
        look: async () => ({ state: 'failed', why: 'render failed',
          no: { message: 'render failed' } }),
        send: async () => {
          if (seller.refuses === what) {
            if (seller.state === 'failed') return { job: { id: 'j1' } };
            return { state: 'refused', why: 'The provider refused it',
              no: { message: 'The provider refused it' } };
          }
          sent.push(what);
          got = await real(a);
          return { done: [Buffer.from(JSON.stringify(
            got.bytes.toString('base64')))] };
        } });
      if (out.state !== 'done') {
        throw new Error(out.no?.message ?? out.why ?? out.state);
      }
      const bytes = Buffer.from(JSON.parse(String(Buffer.from(
        out.files[0]))), 'base64');
      return { bytes, costUsd: got?.costUsd ?? 0 };
    };
  }
  return { ...d, counted: true };
}

async function refusedFilm(state = 'refused') {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-d-'));
  // each order its own paid records
  process.env.MARKETING_PAID_JOBS = path.join(base, 'paid');
  const seller = { refuses: 'shot s3', state };
  const sent = [];
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'gate',
    genPorts: async () => doors(seller, sent),
    agents: { ...standInBriefSeats, write: async () => [reel()],
      seat: async () => SEAT_YES,
      repair: async () => reel(), revise: async () => reel() },
    pictures: async () => ({ bytes: standInPng(), standIn: false }),
    motion: { refusal: async () => [], render: async () => ({ ok: false }) },
    describe: async () => ({ text: 'a film' }),
    briefOf: async () => ({ languages: ['en'], business: 'K',
      sector: 'cafe', goals: 'reach', tone: 'warm' }) });
  const p = (await seams.makePlan('c', 'o1', 1,
    '2026-12-21T08:00:00Z')).pieces[0];
  const first = await seams.makeVideo('c', 'o1', p, p.script);
  // the door files its rows in the job's folder
  const dir = jobDir(path.join(base, 'jobs'), 'gate');
  const rows = () => openRows(path.join(dir, 'order.json'), 'gate')
    .filter((r) => r.matter.startsWith('paid:'));
  seller.refuses = null;
  sent.length = 0;
  const make = () => seams.remake('c', 'o1', { ...p, ...first });
  return { seams, p, first, dir, rows, sent, make, seller };
}

for (const state of ['refused', 'failed']) {
  test(`${state}: the refused shot has a door row and no film`, async () => {
    const t = await refusedFilm(state);
    assert.ok(t.first.film.error);
    assert.equal(t.rows().length, 1);
    const got = await t.make();
    assert.deepEqual(t.sent, [], 'a remake alone sends nothing');
    assert.ok(got.film.error);
  });

  test(`${state}: the piece row's goOn: once, no row`, async () => {
    const t = await refusedFilm(state);
    assert.equal(await t.seams.parts('c', 'o1', 'p1', 'released?'), false);
    await t.seams.parts('c', 'o1', 'p1', 'free');
    await t.seams.parts('c', 'o1', 'p1', 'free');
    const got = await t.make();
    assert.deepEqual(t.sent, ['shot s3']);
    assert.equal(got.film.file, 'p1.mp4');
    assert.deepEqual(t.rows(), []);
  });

  test(`${state}: the door row answered: one take`, async () => {
    const t = await refusedFilm(state);
    const [row] = t.rows();
    await releasePiece(t.dir, row.order, { matter: row.matter,
      words: 'Buy it again.', by: 'account-manager' });
    assert.equal(await t.seams.parts('c', 'o1', 'p1', 'released?'), true);
    await t.seams.parts('c', 'o1', 'p1', 'free');
    const got = await t.make();
    assert.deepEqual(t.sent, ['shot s3']);
    assert.equal(got.film.file, 'p1.mp4');
    assert.deepEqual(t.rows(), []);
  });

  test(`${state}: settled drops the door row and frees nothing`, async () => {
    const t = await refusedFilm(state);
    await t.seams.parts('c', 'o1', 'p1', 'drop');
    assert.deepEqual(t.rows(), []);
    await t.make();
    assert.deepEqual(t.sent, []);
  });

  test(`${state}: another piece's refused send is left as it is`, async () => {
    const t = await refusedFilm(state);
    await t.seams.parts('c', 'o1', 'p2', 'free');
    assert.equal(t.rows().length, 1);
  });
}
