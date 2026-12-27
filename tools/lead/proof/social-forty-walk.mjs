// Our own social order, 40 days, stand-ins only: no paid or model call.
// Copied into tools/lib of the tree under proof by social-forty.mjs.
// node --import tsx tools/lib/zz-forty.mjs <case> <folder>
// case: clean | writer | writer-end | writer-5 | seat | seat-end | seat-5
//   | lost1 | lost2 | lost3
// -end: a person finishes the team's item on day 10; -5: the seat is back
// on day 5 and nobody does anything.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { OWN, openOwnOrder, ownProfile } from './social-own-order.mjs';
import { openRun } from './social-run.mjs';
import { standIns } from './social-rehearsal-standins.mjs';
import { standInArabic } from './social-arabic.mjs';
import { ownSite } from './own-site.mjs';
import { delayFaults } from './zz-delay-lines.mjs';

const [name, dir] = process.argv.slice(2);
const end = name.endsWith('-end');
const alone = name.endsWith('-5');
const silent = name.replace(/-(end|5)$/, '');
const lost = Number(/^lost(\d)$/.exec(name)?.[1] ?? 0);
const folder = path.join(dir, 'order');
fs.mkdirSync(path.join(folder, 'jobs'), { recursive: true });
process.env.MARKETING_PAID_JOBS = path.join(dir, 'paid');
process.env.FAL_KEY = 'stand-in';
process.env.TALK_CLOCK = '1';
const hold = path.join(dir, 'hold.json');
fs.writeFileSync(hold, '{"held":false,"needs":[]}');
process.env.MF_JUDGING_HOLD_FILE = hold;
const { client: C } = OWN;
let now = Date.parse('2026-12-23T06:00:00Z');
let back = false;
let posts = 0;
const iso = () => new Date(now).toISOString();

const { useSpawn } = await import('./claude-spawn.mjs');
const { fakeSeat } = await import('./door-ab-fake.mjs');
const { fakeFal } = await import('./paid-kill-fal.mjs');
const { standInPng } = await import('./social-pictures.mjs');
const { withFixed } = await import('./gen-loop-testkit.mjs');
const { standInReading } = await import('./prompt-write.mjs');

// the seller: every other host is refused
const seller = fakeFal(path.join(dir, 'fal.log'));
globalThis.fetch = async (url, o = {}) => {
  if (!/fal/.test(String(url))) throw new Error('network closed');
  const got = await seller({ url: String(url), method: o.method ?? 'GET' });
  if (o.method === 'POST' && ++posts === lost) {
    throw new TypeError('fetch failed');
  }
  const png = /files\.fal\.media.*\.png/.test(String(url));
  return new Response(png ? standInPng(1080) : got.body,
    { status: got.status, headers: got.headers });
};

const yes = '{"confirmed":true,"settled":true,"words":"I accept it."}';
const followed = () => JSON.parse(standInReading(
  { draft: '', maker: 'nano_banana_3' }).text).followed;
function review(t) {
  const checked = [...t.matchAll(/^## segment (\S+)$/gm)]
    .map((x) => ({ segment: x[1], reason: 'read' }));
  return JSON.stringify({ words: 'The work holds.', adjustments: [],
    checked, followed: followed() });
}
function written(t) {
  const k = t.lastIndexOf('Answer with the prompt only.');
  if (k < 0) return withFixed(t, 'a loaf on a counter, warm light');
  const plan = t.slice(k + 28).split('\n--- ')[0].trim();
  const at = plan.indexOf('The prompt holds these words exactly:');
  if (at < 0) return withFixed(t, plan);
  const head = plan.slice(0, at).split('Composition:')[0].trim();
  return `${head}\n${plan.slice(at + 37).trim()}`;
}
useSpawn(fakeSeat((m) => {
  const t = String(m);
  if (/Say whether you have this ruling/.test(t)
    || /"confirmed"/.test(t.slice(-1500))) {
    return '{"confirmed":true,"settled":true,"words":"I accept it."}';
  }
  if (/"stands"/.test(t.slice(-1500))) {
    return '{"stands":true,"words":"It stands."}';
  }
  if (t.startsWith('--- the draft ---')) return '{"findings":[]}';
  if (/"youngest"/.test(t.slice(-600))) {
    return '{"youngest":40,"words":"Every person is a grown adult."}';
  }
  if (/You looked at a picture and/.test(t.slice(-2500))) return yes;
  if (/"boxes"/.test(t.slice(-1500))) return '{"boxes":[],"words":"None."}';
  if (/under21|"people"/.test(t)) {
    return '{"people":false,"under21":false,"why":""}';
  }
  if (/--- draft ---|--- the made thing ---|"adjustments"/.test(t)) {
    return review(t);
  }
  return /Confirm or not\.|"settled"/.test(t) ? yes : written(t);
}));

let since;
let doneAt;
const fakes = standIns();
const quiet = (who, real) => async (...a) => {
  if (silent === who && !back) {
    since ??= now;
    throw new Error(`the ${who} did not answer`);
  }
  return real(...a);
};
const agents = { ...fakes.agents,
  write: quiet('writer', fakes.agents.write),
  seat: quiet('seat', fakes.agents.seat) };

const { fileRecords } = await import(
  '../../packages/worker-service/src/records.ts');
const records = fileRecords(path.join(folder, 'records'));
await openOwnOrder(records, ['en']);
const profile = path.join(folder, 'profile.json');
fs.copyFileSync(new URL(`../../${ownSite()}/client-profile.json`,
  import.meta.url), profile);
process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
const run = await openRun({ records, folder, say: () => {},
  clock: () => now,
  wiring: { model: 'stand-in', agents,
    profile: ownProfile(records, profile), motion: fakes.motion,
    genPorts: async () => fakes.film, describe: fakes.describe,
    arabicGate: standInArabic, catalogue: 'CATALOGUE',
    designer: fakes.designer, talkAsk: fakes.talkAsk } });

const newVoice = (text) => text.replace(/^Voice: .*$/m,
  'Voice: One team, and you approve it.');
const said = {};
function answer(pieces) {
  for (const p of pieces) {
    if (p.scripting?.status === 'open') {
      return p.form === 'cinematic'
        ? { piece: p.id, kind: 'script-edit',
          text: newVoice(p.scripting.text.en) }
        : { piece: p.id, kind: 'script-approve' };
    }
    if (p.status !== 'waiting') continue;
    if (p.id === 'p1' && !said.comment) {
      said.comment = true;
      return { piece: p.id, kind: 'comment', text: 'warmer light' };
    }
    return { piece: p.id, kind: 'approve' };
  }
  return null;
}

// the app's side: the job-rows step, the alarms, the team queue
const { jobRowsStep } = await import(
  '../../packages/host-prod/src/job-rows-step.ts');
const { marketingAnswerAlarm } = await import(
  '../../packages/marketing/src/marketing/services/figures-learning.ts');
const queue = await import('../../packages/host-prod/src/team-queue.ts');
const signed = { ok: true, records: [{ record: { id: C }, version: 1 }] };
const store = Object.assign(Object.create(run.alarms), {
  operatorViewClientIds: async () => ({ ok: true, clients: ['us', C] }),
  list: async (c, kind, f) => (kind === 'signup-order' && c === C
    ? signed : run.alarms.list(c, kind, f)) });
// each client's rows are worked apart, which asks the database is there
const step = jobRowsStep({ ports: { store }, time: { iso },
  config: { holder: 'proof-forty' },
  db: { query: async () => ({ rows: [] }) } },
  { MF_JOBS_ROOT: path.join(folder, 'jobs') });
const openAlarms = async () => (await Promise.all(['us', C].map(
  async (c) => (await run.alarms.list(c, 'alarm', (a) => !a.closedAt))
    .records.map((x) => ({ c, ...x.record }))))).flat();
const matters = async () => (await queue.listQueue(records)).filter(
  (i) => i.client === C && i.kind === 'triage'
    && (i.state === 'open' || i.state === 'taken'));

async function day() {
  for (let k = 0; k < 8; k += 1) {
    now += k ? 60e3 : 17 * 3600e3;
    await run.tick();
    const a = answer((await run.state())?.pieces ?? []);
    if (!a) return;
    await run.act(a);
  }
}

let delivered = 0;
let triageDays = 0;
for (let d = 1; d <= 40 && !delivered; d += 1) {
  if (end && d === 10) {
    back = true;
    for (const i of await matters()) {
      await queue.finishItem(records, i.id, { id: 'am', name: 'AM' },
        'The seat is back.', iso());
    }
  }
  if (alone && d === 5) back = true;
  await day();
  await step.run();
  if ((await matters()).length) triageDays += 1;
  if (d % 3 === 0) {
    for (const a of (await openAlarms()).filter((x) => !x.answer)) {
      await marketingAnswerAlarm(run.alarms, a.c, a.kind, a.subject, iso(),
        'account-manager', { kind: 'action', words: 'Send it again.',
          ...(a.subject.startsWith('list ') ? { goOn: true } : {}) });
    }
  }
  if ((await run.state())?.delivered) {
    delivered = d;
    doneAt = now;
  }
}
const log = path.join(dir, 'fal.log');
const buys = fs.existsSync(log)
  ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0;
const open = (await openAlarms()).length;
// a silent seat: the order is held with exactly one item a person can see
// and answer on the team's queue, and the client has had one line
const held = await matters();
const messages = await run.ws.queuedMessages(records, C);
const sent = messages.map((m) => m.key);
const faults = delayFaults(messages, { since, done: doneAt });
const one = held.length === 1 && triageDays >= 30;
console.log(`items ${JSON.stringify(held.map((i) => [i.kind, i.at]))}`);
console.log(`client lines ${JSON.stringify(sent)}`);
console.log(`line faults ${JSON.stringify(faults)}`);
const told = sent.some((key) => key.startsWith('delay/'));
const stuck = !delivered && one && told;
const pass = { clean: delivered && buys === 3,
  // a silent check holds its own piece: the others may go on, one buy each
  writer: stuck && buys === 0, seat: stuck && buys > 0 && buys < 3,
  'writer-end': delivered === 10 && buys === 3,
  'seat-end': delivered === 10 && buys === 3,
  'writer-5': delivered > 0 && buys === 3,
  'seat-5': delivered > 0 && buys === 3 }[name]
  ?? (delivered && buys === 4 && open === 0);
const ok = pass && !faults.length;
console.log(`${name} ${ok ? 'PASS' : 'FAIL'} delivered=${delivered} `
  + `buys=${buys} openAlarms=${open} triageDays=${triageDays}`);
process.exit(ok ? 0 : 1);
