#!/usr/bin/env node
// A realistic UAE social content order, from payment to three approved
// pieces, on a fake clock (LEDGER 4kg, 4re, 4rp, 4rs, 4ry): the brief
// is confirmed, a signed Stripe test-mode event pays (the real verify
// path), the first set is made at once, the senior seat judges each
// piece, one piece is changed once, one is approved by the client and
// two by silence, and the package is delivered with its guide.
//   NODE_USE_ENV_PROXY=1 node --import tsx tools/social-order-scenario.mjs
//     [--pictures]
// (NODE_USE_ENV_PROXY=1 only where the key is added by an outbound
// proxy, as in the cloud sessions.)
// `--pictures` runs only the picture step again (when the key exists).
// The pictures are real (Nano Banana 3 on fal, metered, cap USD 3);
// the writer and seats here are scripted seams.
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialOrderJobs }
  from '../packages/worker-service/src/social-order.ts';
import { JOBS } from '../packages/worker-service/src/jobs-table.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { queuedMessages }
  from '../packages/worker-service/src/client-messages.ts';
import { contentZip } from '../apps/web/src/server/content-zip.ts';
import { keepZip, readZip } from '../packages/worker-service/src/zip-store.ts';
import { approve } from './lib/approval-run.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { confirmPayment, fakeEvent, testPayment }
  from './lib/social-order-pay.mjs';
import { jobDir, pictureOrStandIn } from './lib/social-pictures.mjs';

const root = new URL('..', import.meta.url).pathname;
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const matrix = loadApprovals(root);
const agents = org.agents.map((a) => a.id);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'u7-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const JOB = 'INT-u7-social';
const C = 'dune-bakery', ORDER = 'o-1', SECRET = 'whsec_test_secret';
// the package is built from a verified (test-mode) payment, never typed
const payment = testPayment({ client: C, order: ORDER, amount: 90000,
  id: 'zip', secret: SECRET });
const AR = /[\u0600-\u06FF]/;
const say = (s) => console.log(s);
const HOUR = 3_600_000;
let now = Date.parse('2026-12-21T08:00:00Z');
const stamp = () => `+${String(Math.round((now - T0) / HOUR)).padStart(3,
  '0')}h`;
const T0 = now;

const POSTS = [
  { id: 'p1', kind: 'post', day: '2026-12-28', subject: 'fresh sourdough '
    + 'loaves on a marble counter in a Dubai bakery at sunrise',
  en: 'Sourdough, baked at dawn in Al Quoz. Come early.',
  ar: 'خبز العجين المخمّر يُخبز عند الفجر في القوز. تعال مبكرًا.' },
  { id: 'p2', kind: 'carousel', day: '2026-12-30', subject: 'three '
    + 'cardamom pastries on a ceramic plate beside Arabic coffee',
  en: 'Cardamom pastries for your majlis, ordered by 3 pm.',
  ar: '' /* planted fault: the writer forgot the Arabic */ },
  { id: 'p3', kind: 'post', day: '2027-01-01', subject: 'a warm '
    + 'gift box of dates and almond cookies for New Year',
  en: 'A gift box for the new year: dates and almond cookies.',
  ar: 'علبة هدايا للعام الجديد: تمر وكوكيز اللوز.' }];
const AR_FIX = { p2: 'معجنات الهيل لمجلسك، اطلبها قبل الثالثة عصرًا.' };

const bytes = new Map();
const facts = { briefConfirmed: false, paid: false, regulated: false,
  count: 3, business: 'Dune & Co. Bakery' };
const acts = [];
const pictureLog = [];
const piecesOf = new Map();

async function makePiece(spec) {
  const pic = await pictureOrStandIn({ prompt: spec.subject, ratio: '4:5',
    piece: `${spec.id} cover`, job: JOB,
    dir: jobDir(process.env.MF_JOBS_ROOT, JOB) });
  pictureLog.push({ piece: spec.id, standIn: pic.standIn, why: pic.why });
  const name = `${spec.id}.png`;
  bytes.set(spec.id, [{ name, bytes: pic.bytes, standIn: pic.standIn }]);
  return { id: spec.id, kind: spec.kind, platform: 'instagram',
    day: spec.day, caption: { en: spec.en, ar: spec.ar }, files: [name],
    standIn: pic.standIn };
}

async function senior(p) {
  const ask = async (i) => {
    const ok = AR.test(p.caption.ar) && /[A-Za-z]/.test(p.caption.en);
    return i.kind === 'consult' ? { stance: 'approve', reasons: [] }
      : ok ? { verdict: 'approve', reasons: ['both languages, on brief'] }
        : { verdict: 'return', reasons: ['the Arabic caption is missing'] };
  };
  const r = await approve({ artifact: 'copy-deliverable', matrix, agents,
    order: ORDER,    ask, now: () => new Date(now).toISOString() });
  say(`${stamp()} senior seat ${r.by} on ${p.id}: ${r.status}`
    + (r.status === 'held' ? ' (sent back)' : ''));
  return r.status === 'signed-off' ? { ok: true }
    : { ok: false, reasons: ['the Arabic caption is missing'] };
}

const ports = {
  orders: async () => [ORDER], facts: async () => facts,
  makeSet: async (_c, _o, n) => {
    const pieces = [];
    for (const s of POSTS.slice(0, n)) pieces.push(await makePiece(s));
    return { ok: true, pieces };
  },
  senior: async (_c, _o, p) => senior(p),
  repair: async (_c, _o, p) => ({ ...p, caption: { en: p.caption.en,
    ar: AR_FIX[p.id] ?? p.caption.ar } }),
  revise: async (_c, _o, p, req) => ({ ...p, caption: {
    en: `${p.caption.en} (changed: ${req})`, ar: p.caption.ar } }),
  acts: async () => acts.splice(0), settle: async () => {},
  deliver: async (_c, _o, pieces) => {
    const z = contentZip({ paid: payment.paid, pieces: pieces.map((p) => ({
      date: p.day, platform: p.platform, caption: p.caption.en,
      captionAr: p.caption.ar, files: bytes.get(p.id) })) });
    if (!z.ok) return { ok: false, message: z.reason };
    const ref = keepZip(C, z.zip);
    piecesOf.set('zip', z.zip);
    return { ok: true, ref, sha256: (await import('node:crypto'))
      .createHash('sha256').update(z.zip).digest('hex') };
  },
};

async function picturesOnly() {
  say('picture step on its own (Nano Banana 3 through the door)');
  const dir = jobDir(process.env.MF_JOBS_ROOT, JOB);
  for (const s of POSTS) {
    const r = await pictureOrStandIn({ prompt: s.subject, ratio: '4:5',
      job: JOB, dir, piece: `${s.id} cover` });
    say(`${s.id}: ${r.standIn ? `stand-in (${r.why})` : 'made'}`);
    if (!r.standIn) fs.writeFileSync(path.join(work, `${s.id}.png`),
      r.bytes);
  }
  say(`pictures in ${work}`);
}

function spent() {
  const f = path.join(jobHome(process.env.MF_JOBS_ROOT, JOB),
    'usage.jsonl');
  if (!fs.existsSync(f)) return 0;
  return fs.readFileSync(f, 'utf8').trim().split('\n').map((l) =>
    JSON.parse(l)).filter((l) => l.outcome === 'ok')
    .reduce((n, l) => n + Number(l.costUsd || 0), 0);
}

function names(zip) {
  const out = [];
  let end = zip.length - 22;
  while (zip.readUInt32LE(end) !== 0x06054b50) end--;
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const n = zip.readUInt16LE(at + 28);
    out.push(zip.toString('utf8', at + 46, at + 46 + n));
    at += 46 + n + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return out;
}

async function main() {
  if (process.argv.includes('--pictures')) return picturesOnly();
  const records = memoryRecords();
  const env = { records, settings: SERVICE_DEFAULTS, owner: 'scenario',
    ports: { socialOrders: ports },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = JOBS.find((j) => j.id === 'social-order');
  const seen = new Set();
  const tick = async () => {
    await socialOrderJobs(env, row, C, new Date(now).toISOString(),
      'Asia/Dubai');
    for (const m of await queuedMessages(records, C)) {
      if (seen.has(m.key)) continue;
      seen.add(m.key);
      say(`${stamp()} MESSAGE ${m.key.replace(`social/${ORDER}/`, '')}`
        + `${m.link ? ` link=${m.link}` : ''}\n    EN: ${m.en}\n    AR: ${
          m.ar}`);
    }
  };
  const state = () => records.get('social-order', `${C}/${ORDER}`);
  say(`UAE client ${facts.business}; start ${new Date(now).toISOString()}`);
  await tick();
  now += HOUR; facts.briefConfirmed = true;
  say(`${stamp()} the client confirms the read-back brief`);
  await tick();
  now += HOUR;
  await payStep();
  await tick();
  say(`${stamp()} first set made: ${(await state()).pieces.map((p) =>
    `${p.id}:${p.status}`).join(' ')}`);
  now += HOUR;
  say(`${stamp()} client approves p1 and asks one change to p2`);
  acts.push({ id: 'a1', piece: 'p1', at: '', kind: 'approve' },
    { id: 'a2', piece: 'p2', at: '', kind: 'comment',
      text: 'change the colour of the plate to green' });
  await tick();
  for (let i = 0; i < 12 && !(await state()).done; i++) {
    now += 6 * HOUR;
    if (i === 1) {
      say(`${stamp()} client asks a second change to p2 (not free)`);
      acts.push({ id: 'a3', piece: 'p2', at: '', kind: 'comment',
        text: 'and a different font' });
    }
    await tick();
  }
  const s = await state();
  say(`${stamp()} FINAL ${s.pieces.map((p) => `${p.id}:${p.status}/${
    p.approvedBy}`).join(' ')} done=${s.done}`);
  report(s);
}

async function payStep() {
  const good = fakeEvent({ client: C, order: ORDER, amount: 90000,
    secret: SECRET, nowMs: now, id: 'a' });
  const tries = [['wrong secret', { ...good, secret: 'whsec_x' }],
    ['body changed', { ...good, body: good.body.replace('90000', '1') }],
    ['another order', fakeEvent({ client: C, order: 'o-2', amount: 90000,
      secret: SECRET, nowMs: now, id: 'b' })]];
  for (const [what, e] of tries) {
    const r = confirmPayment({ body: e.body, header: e.header,
      secret: e.secret ?? SECRET, nowMs: now, expect: { client: C,
        order: ORDER } });
    say(`${stamp()} Stripe test event, ${what}: ${r.ok ? 'PAID (BUG)'
      : `refused (${r.why})`}`);
  }
  const r = confirmPayment({ ...good, secret: SECRET, nowMs: now,
    expect: { client: C, order: ORDER } });
  say(`${stamp()} Stripe test event, signed: ${r.ok ? `verified, ${
    r.event.amount / 100} ${r.event.currency}, order paid` : 'refused'}`);
  facts.paid = r.ok;
}

function report(s) {
  const zip = piecesOf.get('zip');
  say('--- package');
  if (zip) {
    say(names(zip).join('\n'));
    const ref = `zips/${C}/${(zip && 0) || ''}`;
    void ref;
  }
  say('--- pictures');
  say(`spent: USD ${spent().toFixed(4)} (cap 3)`);
  for (const p of pictureLog) say(`${p.piece}: ${p.standIn
    ? `STAND-IN, said: ${p.why}` : 'made by Nano Banana 3'}`);
  say(`reads back from the kept folder: ${zip && readZip(C,
    fs.readdirSync(path.join(process.env.MARKETING_ZIPS_DIR, C))[0]
      ? `zips/${C}/${fs.readdirSync(path.join(
        process.env.MARKETING_ZIPS_DIR, C))[0]}` : '') ? 'yes' : 'no'}`);
  say(`zip kept under ${process.env.MARKETING_ZIPS_DIR}`);
  say(`pieces approved by client: ${s.pieces.filter((p) =>
    p.approvedBy === 'client').length}, by silence: ${s.pieces.filter(
    (p) => p.approvedBy === 'silence').length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
