// Our own order (one carousel, a motion reel, a cinematic reel) through
// the real picture door on a stand-in seller, which loses the answer of
// one send: the `lose`th. Stand-ins only: no paid or model call.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ownSite } from './own-site.mjs';
import { bare, pointedReply } from './points-testkit.mjs';

const YES = '{"confirmed":true,"settled":true,"words":"I accept it."}';

/** The prompt the writer is asked for, with the words it must hold. */
function written(t, withFixed) {
  const k = t.lastIndexOf('Answer with the prompt only.');
  if (k < 0) return withFixed(t, 'a loaf on a counter, warm light');
  const plan = t.slice(k + 28).split('\n--- ')[0].trim();
  const at = plan.indexOf('The prompt holds these words exactly:');
  if (at < 0) return withFixed(t, plan);
  const head = plan.slice(0, at).split('Composition:')[0].trim();
  return `${head}\n${plan.slice(at + 37).trim()}`;
}

/** What the stand-in seat says to each ask of this order. */
function seatSays(t, { withFixed, followed }) {
  if (/Say whether you have this ruling/.test(t)
    || /"confirmed"/.test(t.slice(-1500))) return YES;
  if (/"stands"/.test(t.slice(-1500))) {
    return '{"stands":true,"words":"It stands."}';
  }
  if (t.startsWith('--- the draft ---')) return '{"findings":[]}';
  if (/"youngest"/.test(t.slice(-600))) {
    return '{"youngest":40,"words":"Every person is a grown adult."}';
  }
  if (/You looked at a picture and/.test(t.slice(-2500))) return YES;
  if (/"boxes"/.test(t.slice(-1500))) return '{"boxes":[],"words":"None."}';
  if (/under21|"people"/.test(t)) {
    return '{"people":false,"under21":false,"why":""}';
  }
  if (/--- draft ---|--- the made thing ---|"adjustments"/.test(t)) {
    const checked = [...t.matchAll(/^## segment (\S+)$/gm)]
      .map((x) => ({ segment: x[1], reason: 'read' }));
    return JSON.stringify({ words: 'The work holds.', adjustments: [],
      checked, followed: followed() });
  }
  return /Confirm or not\.|"settled"/.test(t) ? YES : written(t, withFixed);
}

/** The seller and the seats stand in; `sent` lists each buy. */
async function standIn(dir, lose) {
  const { useSpawn } = await import('./claude-spawn.mjs');
  const { fakeSeat } = await import('./door-ab-fake.mjs');
  const { fakeFal } = await import('./paid-kill-fal.mjs');
  const { standInPng } = await import('./social-pictures.mjs');
  const { withFixed } = await import('./gen-loop-testkit.mjs');
  const { standInReading } = await import('./prompt-write.mjs');
  const seller = fakeFal(path.join(dir, 'fal.log'));
  const sent = [];
  globalThis.fetch = async (url, o = {}) => {
    if (!/fal/.test(String(url))) throw new Error('network closed');
    const got = await seller({ url: String(url),
      method: o.method ?? 'GET' });
    if (o.method === 'POST' && sent.push(String(url)) === lose) {
      throw new TypeError('fetch failed');
    }
    const png = /files\.fal\.media.*\.png/.test(String(url));
    return new Response(png ? standInPng(1080) : got.body,
      { status: got.status, headers: got.headers });
  };
  const followed = () => JSON.parse(standInReading(
    { draft: '', maker: 'nano_banana_3' }).text).followed;
  useSpawn(fakeSeat((m) => pointedReply(m,
    seatSays(bare(m), { withFixed, followed }))));
  return sent;
}

/** The client's answer to what waits on them, or null. */
function clientAnswer(pieces) {
  for (const p of pieces) {
    if (p.scripting?.status === 'open') {
      return { piece: p.id, kind: 'script-approve' };
    }
    if (p.status === 'waiting') return { piece: p.id, kind: 'approve' };
  }
  return null;
}

// the real picture door files each use of the owner's lift of the order
const LIFTS = new URL('../../jobs/mubinflow-social-1/lifts/',
  import.meta.url);
const lifts = () => (fs.existsSync(LIFTS) ? fs.readdirSync(LIFTS) : []);

/** Takes away the lift records filed since now, by name. */
export function liftsKept() {
  const had = new Set(lifts());
  return () => {
    for (const f of lifts().filter((x) => !had.has(x))) {
      fs.rmSync(new URL(f, LIFTS));
    }
  };
}

/** The app's job-rows step over this order's job folder. */
async function rowsStep(run, records, folder, iso, C) {
  const { jobRowsStep } = await import(
    '../../packages/host-prod/src/job-rows-step.ts');
  const signed = { ok: true, records: [{ record: { id: C }, version: 1 }] };
  const store = Object.assign(Object.create(run.alarms), {
    operatorViewClientIds: async () => ({ ok: true, clients: ['us', C] }),
    list: async (c, kind, f) => (kind === 'signup-order' && c === C
      ? signed : run.alarms.list(c, kind, f)) });
  return jobRowsStep({ ports: { store }, time: { iso },
    config: { holder: 'lost-still' },
    db: { query: async () => ({ rows: [] }) } },
    { MF_JOBS_ROOT: path.join(folder, 'jobs') });
}

/** The order opened; `days(n)` passes days of it, the client answering. */
export async function lostStill(lose) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'still-'));
  const folder = path.join(dir, 'order');
  fs.mkdirSync(path.join(folder, 'jobs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'hold.json'), '{"held":false,"needs":[]}');
  Object.assign(process.env, { MARKETING_PAID_JOBS: path.join(dir, 'paid'),
    FAL_KEY: 'stand-in', TALK_CLOCK: '1',
    MF_JUDGING_HOLD_FILE: path.join(dir, 'hold.json'),
    MARKETING_ZIPS_DIR: path.join(folder, 'zips') });
  const sent = await standIn(dir, lose);
  const { OWN, openOwnOrder, ownProfile } = await import(
    './social-own-order.mjs');
  const { openRun } = await import('./social-run.mjs');
  const { standIns } = await import('./social-rehearsal-standins.mjs');
  const { standInArabic } = await import('./social-arabic.mjs');
  const { fileRecords } = await import(
    '../../packages/worker-service/src/records.ts');
  const records = fileRecords(path.join(folder, 'records'));
  await openOwnOrder(records, ['en']);
  // the run teaches a copy of our profile, never the filed one
  const profile = path.join(folder, 'profile.json');
  fs.copyFileSync(new URL(`../../${ownSite()}/client-profile.json`,
    import.meta.url), profile);
  const fakes = standIns();
  let now = Date.parse('2026-12-23T06:00:00Z');
  const run = await openRun({ records, folder, say: () => {},
    clock: () => now, wiring: { model: 'stand-in', agents: fakes.agents,
      profile: ownProfile(records, profile), motion: fakes.motion,
      genPorts: async () => fakes.film, describe: fakes.describe,
      arabicGate: standInArabic, catalogue: 'CATALOGUE',
      designer: fakes.designer, talkAsk: fakes.talkAsk } });
  const at = () => new Date(now).toISOString();
  const step = await rowsStep(run, records, folder, at, OWN.client);
  const day = async () => {
    for (let k = 0; k < 8; k += 1) {
      now += k ? 60e3 : 17 * 3600e3;
      await run.tick();
      const a = clientAnswer((await run.state())?.pieces ?? []);
      if (!a) return;
      await run.act(a);
    }
  };
  const days = async (n) => {
    for (let d = 0; d < n && !(await run.state())?.delivered; d += 1) {
      await day();
      await step.run();
    }
  };
  const rows = async () => (await run.alarms.list(OWN.client, 'alarm'))
    .records.map((x) => x.record).filter((x) => !x.closedAt);
  return { run, days, rows, sent, at, client: OWN.client };
}
