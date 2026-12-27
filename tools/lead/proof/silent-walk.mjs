// Our own social order, 40 days, stand-ins only: no paid or model call.
// Copied into tools/lib of the tree under proof by social-forty.mjs.
// node --import tsx tools/lib/zz-forty.mjs <case> <folder>
// case: clean | writer | writer-end | seat | seat-end | lost1 | lost2 | lost3
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { OWN, openOwnOrder, ownProfile } from './social-own-order.mjs';
import { openRun } from './social-run.mjs';
import { standIns } from './social-rehearsal-standins.mjs';
import { standInArabic } from './social-arabic.mjs';
import { ownSite } from './own-site.mjs';

const [name, dir] = process.argv.slice(2);
// <seat>@<mode>: silent five days, then back; mode nobody | goon | page
const [who, mode] = name.split('@');
const seen = new Set();
const down = (seat) => { seen.add(seat); return who === seat && !back; };
const end = name.endsWith('-end');
const silent = name.replace('-end', '');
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
// the whole process reads the walk's clock, as a server reads its own
const { mock } = await import('node:test');
mock.timers.enable({ apis: ['Date'], now });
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
const label = (t) => {
  if (/Say whether you have this ruling/.test(t)) return 'door.have';
  if (/"stands"/.test(t.slice(-1500))) return 'door.rule';
  if (t.startsWith('--- the draft ---')) return 'door.findings';
  if (/"youngest"/.test(t.slice(-600))) return 'door.age';
  if (/You looked at a picture and/.test(t.slice(-2500))) return 'door.look';
  if (/"boxes"/.test(t.slice(-1500))) return 'door.boxes';
  if (/under21|"people"/.test(t)) return 'door.people';
  if (/--- draft ---|--- the made thing ---|"adjustments"/.test(t)) {
    return 'door.review';
  }
  return /Confirm or not\.|"settled"|"confirmed"/.test(t) ? 'door.confirm'
    : 'door.write';
};
/** A silent model ends its call in error, as claude does. */
const seatFake = (spawn) => (cmd, args) => {
  const p = spawn(cmd, args);
  const end = p.stdout.end.bind(p.stdout);
  p.stdout.end = (line) => end(String(line).includes('\\u0000silent')
    ? `${JSON.stringify({ ...JSON.parse(line), is_error: true,
      api_error_status: 529, result: 'no answer' })}\n` : line);
  return p;
};
useSpawn(seatFake(fakeSeat((m) => {
  const t = String(m);
  if (down(label(t))) return '\u0000silent';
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
})));

const fakes = standIns();
/** Every function of `o`, silent while its name is the one under test. */
const calls = {};
const SEATS = /^(agents|describe|designer|arabicGate|talkAsk|film\.(castVoice|castBed|portrait|compareBar|prepared|shot|speech))/;
const gone = (who) => Object.assign(new Error(`${who} did not answer`),
  SEATS.test(who) ? { noAnswer: true } : {});
const deaf = (prefix, o) => {
  if (typeof o === 'function') {
    return async (...a) => {
      calls[`${prefix}${down(prefix) ? '!' : ''}`] = 1 + (calls[`${prefix}${down(prefix) ? '!' : ''}`] ?? 0);
      if (down(prefix)) throw gone(prefix);
      return o(...a);
    };
  }
  if (!o || typeof o !== 'object') return o;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k,
    typeof v === 'function' ? deaf(`${prefix}.${k}`, v) : v]));
};
const quiet = (who, real) => async (...a) => {
  if (silent === who && !back) throw new Error(`the ${who} did not answer`);
  return real(...a);
};
let repairs = 0;
const agents = deaf('agents', { ...fakes.agents,
  repair: async (...a) => { repairs += 1; return fakes.agents.repair(...a); } });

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
    profile: ownProfile(records, profile),
    motion: deaf('motion', fakes.motion),
    genPorts: async () => barred({ ...deaf('film', fakes.film), counted: true }),
    describe: deaf('describe', fakes.describe),
    arabicGate: deaf('arabicGate', standInArabic), catalogue: 'CATALOGUE',
    designer: deaf('designer', fakes.designer),
    talkAsk: deaf('talkAsk', fakes.talkAsk) } });

// case film.bar: the film fails the bar and the seat of its talk is
// silent; back again, it recuts and the recut film passes
const { had, ruled } = await import('./had-testkit.mjs');
const { readBar } = await import('./film-bar.mjs');
let recut = false;
let saidBack = 0;
const barLines = (pass) => Object.fromEntries(readBar().aspects.map((a) =>
  [a.id, { pass, seen: pass ? `${a.id} is met` : `${a.id} is missing` }]));
const barred = (d) => (who !== 'film.bar' ? d : { ...d,
  job: 'INT-social-' + C,
  compareBar: async () => ({ aspects: barLines(recut) }),
  join: async (files, out, shape) => {
    const r = await d.join(files, out, shape);
    if (recut) fs.appendFileSync(out, 'recut');
    return r;
  },
  barSay: async (_role, step) => {
    if (!back) {
      calls['film.bar!'] = 1 + (calls['film.bar!'] ?? 0);
      throw gone('film.compareBar');
    }
    if (step === 'have') return had('I have it.');
    if (step === 'rule') return ruled('Meet every line.', false);
    if (step === 'confirm') return had('I confirm.');
    recut = true;
    saidBack += 1;
    return JSON.stringify({ words: 'I change the captions.',
      captions: saidBack % 2 === 1 });
  } });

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
const step = jobRowsStep({ ports: { store }, time: { iso },
  config: { holder: 'rig' }, db: { query: async () => ({ rows: [] }) } },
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
    mock.timers.setTime(now);
    await run.tick();
    const a = answer((await run.state())?.pieces ?? []);
    if (!a) return;
    await run.act(a);
  }
}

let delivered = 0;
let triageDays = 0;
for (let d = 1; d <= 40 && !delivered; d += 1) {
  if (d === 6) back = true;
  if (mode === 'page' && d === 6) {
    for (const i of await matters()) {
      await queue.finishItem(records, i.id, { id: 'am', name: 'AM' },
        'The seat is back.', iso());
    }
  }
  await day();
  await step.run();
  if ((await matters()).length) triageDays += 1;
  if (mode === 'once' && d === 6) {
    for (const x of await openAlarms()) {
      await marketingAnswerAlarm(run.alarms, x.c, x.kind, x.subject, iso(),
        'account-manager', { kind: 'action', words: 'Send it again.',
          goOn: true });
    }
  }
  if (mode === 'goon' && d % 3 === 0) {
    for (const a of (await openAlarms()).filter((x) => !x.answer)) {
      await marketingAnswerAlarm(run.alarms, a.c, a.kind, a.subject, iso(),
        'account-manager', { kind: 'action', words: 'Send it again.',
          ...(a.kind === 'talk-held' ? { goOn: true } : {}) });
    }
  }
  if ((await run.state())?.delivered) delivered = d;
}
const log = path.join(dir, 'fal.log');
const buys = fs.existsSync(log)
  ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0;
const open = (await openAlarms()).length;
if (process.env.DUMP) console.log('CALLS', JSON.stringify(calls));
if (process.env.DUMP) {
  console.log('ALARMS', JSON.stringify(await openAlarms()));
  console.log('STATE', JSON.stringify((await run.state())?.pieces?.map((p) =>
    [p.id, p.kind, p.status, p.film?.error, p.scripting?.status])));
  console.log('CALLS', JSON.stringify(calls));
}
const late = (await records.list('client-message', `${C}/`))
  .map((x) => x.value.key).filter((k) => /delay|waiting|stuck|still/i
    .test(k)).length;
const pass = delivered && open === 0 && buys === 3;
console.log(`${name} ${pass ? 'PASS' : 'FAIL'} delivered=${delivered} `
  + `buys=${buys} openAlarms=${open} late=${late} items=${(await matters()).length} `
  + `triageDays=${triageDays} repairs=${repairs}`);
if (who === 'none') console.log(`SEATS ${[...seen].sort().join(',')}`);
process.exit(pass ? 0 : 1);
