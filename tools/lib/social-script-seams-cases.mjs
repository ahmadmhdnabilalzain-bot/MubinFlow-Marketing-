// A package-1 social order through the REAL seams (socialSeams over the
// real writer gates, vetting, picture step and generated-film path) on
// recorded stand-ins for every paid call, from payment to the review
// screen, script-first (LEDGER 4xa, 4xb). Nothing is spent. Prints one
// JSON line (the facts the test reads); with PROOF=1 also a timeline.
//   node --import tsx tools/lib/social-script-seams-cases.mjs
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInPng } from './social-pictures.mjs';
import { fakePorts } from './genfilm-fakes.mjs';
import { testPayment } from './social-order-pay.mjs';
import { REAL } from './social-film.mjs';
import { socialOrderWiring } from './social-order-wiring.mjs';
import { dryAgents } from './social-calendar-dry-agents.mjs';
import * as ws from '../../packages/worker-service/src/index.ts';
import { socialOrderJobs }
  from '../../packages/worker-service/src/social-order.ts';
import { JOBS } from '../../packages/worker-service/src/jobs-table.ts';
import { SERVICE_DEFAULTS }
  from '../../packages/worker-service/src/settings.ts';
import { queuedMessages }
  from '../../packages/worker-service/src/client-messages.ts';

const CLIENT = 'demo-bakery', order = 'o1', H = 3_600_000;
const T0 = Date.parse('2026-12-21T08:00:00Z');
const proof = process.env.PROOF === '1';
const say = (s = '') => { if (proof) console.log(s); };
const gulf = (ms) => new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dubai', weekday: 'short', day: '2-digit', month: 'short',
  hour: '2-digit', minute: '2-digit', hour12: false }).format(
  new Date(ms)).replace(',', '');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'script-seams-'));
const recs = ws.fileRecords(path.join(folder, 'service'));
const pkg = JSON.parse(fs.readFileSync(new URL('../../org/packages.json',
  import.meta.url), 'utf8')).packages.find((p) => p.id
  === 'social-package-1');

// the stand-ins: the dry writer, a revise that applies a script edit
const gen = [], dry = dryAgents(), edits = [];
const voice = (t) => /^Voice: (.*)$/m.exec(t)?.[1];
const newWords = (p) => ({ ...p, film: { ...p.film,
  shots: p.film.shots.map((s, i) => i === 0 ? { ...s,
    line: 'A line nobody approved.' } : s) } });
// a carousel names its family, so its slides are really drawn; every
// family waits for the floor, so this dry run draws as a studio proof
const drawn = (p) => p.kind === 'carousel'
  ? { ...p, design: { ...p.design, family: 'crumb' } } : p;
const agents = { ...dry.agents,
  write: async (...a) => (await dry.agents.write(...a)).map(drawn),
  repair: async (b, p, why) => (
  why[0] === 'seat: say more' && p.film ? newWords(p)
    : dry.agents.repair(b, p, why)), revise: async (_b, p, req) => {
  if (req === 'new words' && p.film) {
    return { ...p, film: { ...p.film, shots: p.film.shots.map((s, i) =>
      i === 0 ? { ...s, line: 'Open from seven.' } : s) } };
  }
  if (req === 'warmer music') {
    return { ...p, film: { ...p.film, score: { prompt: 'warm oud' } } };
  }
  if (!/client edited the video script/.test(req) || !p.film) return p;
  edits.push(req);
  const line = voice(req);
  return { ...p, film: { ...p.film, shots: p.film.shots.map((s, i) =>
    i === 0 && line && line !== 'none' ? { ...s, line } : s) } };
} };
const render = async ({ id, dir }) => {
  gen.push(`motion-render ${id}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.mp4`), 'mp4');
  fs.writeFileSync(path.join(dir, `${id}-sheet.png`), standInPng());
  return { ok: true, film: path.join(dir, `${id}.mp4`),
    sheet: path.join(dir, `${id}-sheet.png`),
    measures: { lengthMs: 2000, framesWritten: 30 }, frames: [0, 1000] };
};
const glog = [];
const ports = fakePorts(glog);
ports.join = async (files, o) => { fs.writeFileSync(o, 'film'); };
// the host's two music doors: a film asked for music and short of it waits
ports.music = async () => ({ bytes: Buffer.from('mp3'), costUsd: 0.01 });
ports.mix = async () => {};
const wired = await socialOrderWiring({ arabicGate: standInArabic,
  records: recs, model: 'fake',
  base: folder, jobsRoot: path.join(folder, 'jobs'), agents, proof: true,
  // the pictures play made ones: a marked stand-in is never shown
  pictures: async (a) => ({ ...await dry.picture(a), standIn: false }),
  motion: { refusal: REAL.refusal, render },
  catalogue: 'CATALOGUE', describe: async () => ({ text: 'DESCRIPTION' }),
  genPorts: async () => ports });
let setCalls = 0;
wired.ports.makeSet = async () => { setCalls++; return { ok: false,
  message: 'makeSet reached' }; };
process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
const env = { records: recs, settings: SERVICE_DEFAULTS, owner: 'dry',
  ports: { socialOrders: wired.ports }, host: { run: {}, ports: {
    notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      // no film of this run was turned down by our team
      list: async () => ({ ok: true, records: [] }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
const row = JOBS.find((j) => j.id === 'social-order');

await ws.openSocialOrder(recs, { client: CLIENT, order, business:
  'Kestrel Bakery',
  offer: 'from 7 am to 3 pm', count: pkg.piecesPerMonth, regulated: false,
perPeriod: pkg.perPeriod });
await ws.confirmSocialBrief(recs, CLIENT, order, { business:
  'Kestrel Bakery',
  offer: 'from 7 am to 3 pm', sector: 'bakery', goals: 'sourdough orders',
tone: 'warm', days: [], languages: ['en'],
    positioning: Object.fromEntries(['buyer', 'today',
  'cost', 'difference'].map((k) => [k, k === 'buyer'
  ? { say: 'Families nearby', source: 'brief' }
  : [{ say: `Filed ${k}`, source: 'brief' }]])) });
await ws.setFirstDay(recs, CLIENT, order, '2026-12-28',
  new Date(T0 - 3 * H).toISOString());
await ws.markSocialPaid(recs, CLIENT, order, testPayment({ client: CLIENT,
  order, amount: 800_000, id: 'dry1', nowMs: T0 }));

const iso = (ms) => new Date(ms).toISOString();
// the mail sender, as the host runs it: what a tick queued goes out at
// once, and only a sent message counts as told
const mailGoes = async (ms) => {
  for (const { key } of await recs.list('client-message')) {
    if (await recs.get('client-message-sent', key)) continue;
    await recs.put('client-message-sent', key, { at: iso(ms) });
  }
};
const tick = async (ms) => {
  const ran = await socialOrderJobs(env, row, CLIENT, iso(ms),
    'Asia/Dubai');
  await mailGoes(ms);
  return ran;
};
const rec = () => recs.get('social-order', `${CLIENT}/${order}`);
const act = (a, ms) => ws.recordSocialAct(recs, CLIENT, order, a, iso(ms));
const shots = () => glog.filter((l) => l.name === 'shot').length
  + gen.length;
const out = { };

say(`payment verified ${gulf(T0)} (Asia/Dubai)`);
await tick(T0);
let st = await rec();
const vids = st.pieces.filter((p) => p.scripting);
out.plan = { pieces: st.pieces.length, videos: vids.length,
  videosMade: st.pieces.filter((p) => p.film).length,
  filmCallsAtPlan: shots(), makeSetCalls: setCalls,
  firstScript: vids[0].scripting.text.en };
say(`plan made: ${st.pieces.length} pieces, ${vids.length} video scripts,`
  + ` film calls so far ${shots()}, makeSet calls ${setCalls}`);
say(`first script:\n${vids[0].scripting.text.en}`);
const film = vids.filter((p) => p.form === 'cinematic');
const [a, b] = film, c = vids.find((p) => p.form === 'motion');
await act({ piece: a.id, kind: 'script-approve' }, T0 + 3 * H);
await act({ piece: b.id, kind: 'script-edit', text: b.scripting.text.en
  .replace(/^Voice: .*$/m, 'Voice: Warm bread, ready at seven.') },
T0 + 3 * H);
await act({ piece: c.id, kind: 'script-edit', text: `${c.scripting.text.en}`
  + '\nVoice: Posts by MubinFlow today.' }, T0 + 3 * H);
await tick(T0 + 3 * H);
st = await rec();
const by = (id) => st.pieces.find((p) => p.id === id);
out.answers = { approvedMade: !!by(a.id).film,
  editedMade: !!by(b.id).film, editedLine: voice(by(b.id).scripting.text.en),
  returnedStatus: by(c.id).scripting.status,
  returnedReasons: by(c.id).scripting.returned,
  reviseCalls: edits.length };
say(`client answers ${gulf(T0 + 3 * H)}: ${a.id} approved, ${b.id} edited `
  + `(voice now: ${out.answers.editedLine}), ${c.id} edit returned: `
  + `${out.answers.returnedReasons?.join('; ')}`);
await tick(T0 + 47.9 * H);
st = await rec();
out.beforeDeadline = { made: st.pieces.filter((p) => p.film).length,
  open: st.pieces.filter((p) => p.scripting?.status === 'open').length };
say(`before the window closes (${gulf(T0 + 47.9 * H)}): videos made `
  + `${out.beforeDeadline.made}, scripts open ${out.beforeDeadline.open}`);
await tick(T0 + 48.1 * H);
await tick(T0 + 49 * H);
st = await rec();
out.review = { videosMade: st.pieces.filter((p) => p.scripting
  && (p.film || p.files.length)).length,
  allWaiting: st.pieces.every((p) => p.status === 'waiting'),
  shownTogether: new Set(st.pieces.map((p) => p.shownAt)).size === 1,
  returnedKept: by(c.id).scripting.text.en === c.scripting.text.en,
  makeSetCalls: setCalls, videoBefore: 0,
  filmCalls: shots() };
say(`review screen ${gulf(T0 + 49 * H)}: every piece waiting `
  + `${out.review.allWaiting}, shown together ${out.review.shownTogether},`
  + ` videos made ${out.review.videosMade} of ${vids.length}, makeSet `
  + `calls ${setCalls}`);
// after the videos are made: a comment on the words, one on the music
await act({ piece: a.id, kind: 'comment', text: 'new words' }, T0 + 50 * H);
await act({ piece: b.id, kind: 'comment', text: 'warmer music' },
  T0 + 50 * H);
await tick(T0 + 50 * H);
st = await rec();
out.changed = { words: by(a.id).scripting.status,
  wordsHeld: by(a.id).status, wordsScript: by(a.id).scripting.text.en,
  music: by(b.id).scripting.status, musicShown: by(b.id).status };
// a seat's fix may not put new words into an approved video
const before = shots();
out.fix = { refused: await wired.ports.repair(CLIENT, order, by(b.id),
  ['seat: say more']).then(() => '', (e) => e.message) };
out.fix.rendered = shots() - before;
out.messages = (await queuedMessages(recs, CLIENT)).map((m) => m.key
  .replace(`social/${order}/`, ''));
for (const m of await queuedMessages(recs, CLIENT)) {
  if (/script/.test(m.key)) say(`  [${m.key.replace(`social/${order}/`,
    '')}] ${m.en}`);
}
console.log(JSON.stringify(out));
