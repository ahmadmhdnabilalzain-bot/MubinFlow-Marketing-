// The walk of tools/social-order-held-walk.test.mjs: the real order job,
// records, wiring and seams; every model and picture a stand-in.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const at = (p) => import(new URL(`../../packages/worker-service/src/${p}`,
  import.meta.url).href);
const { socialOrderJobs } = await at('social-order.ts');
const { JOBS } = await at('jobs-table.ts');
const { memoryRecords } = await at('records.ts');
const { SERVICE_DEFAULTS } = await at('settings.ts');
const S = await at('social-order-store.ts');
const { socialOrderWiring } = await import('./social-order-wiring.mjs');
const { testPayment } = await import('./social-order-pay.mjs');
const { standIns } = await import('./social-rehearsal-standins.mjs');
const { standInArabic } = await import('./social-arabic.mjs');

const C = 'palm-laundry', O = 'o-held';
const post = (n, text) => ({ kind: 'post', platform: 'instagram',
  day: `2026-12-2${n}`, picture: `Folded linen, view ${n}`,
  hashtags: ['#UAE', '#Laundry', '#PalmLaundry'], caption: { en: text } });
const WRITTEN = [post(6, 'We collect on Monday.'),
  post(7, 'Open 9 hours a day.'), post(8, 'We return it pressed.')];

async function rig(brief) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-'));
  process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
  const records = memoryRecords(), fakes = standIns(), told = [];
  const agents = { ...fakes.agents,
    write: async () => { fakes.log.push({ call: 'write' });
      return structuredClone(WRITTEN); },
    repair: async (_b, p) => { fakes.log.push({ call: 'repair' });
      return p; } };
  const wiring = await socialOrderWiring({ records, model: 'stand-in',
    agents, base: path.join(work, 'base'),
    jobsRoot: path.join(work, 'jobs'), pictures: fakes.pictures,
    motion: fakes.motion, genPorts: async () => fakes.film,
    describe: fakes.describe, arabicGate: standInArabic,
    catalogue: 'CATALOGUE', briefOf: async () => structuredClone(brief) });
  const env = { records, settings: SERVICE_DEFAULTS, owner: 'walk',
    ports: { socialOrders: wiring.ports },
    host: { run: {}, ports: { notify: { put: async (m) => { told.push(m);
      return { ok: true }; } }, store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
  return { records, fakes, env };
}

export async function walkHeld() {
  const brief = { business: 'Palm Laundry', sector: 'laundry in Ajman',
    goals: 'weekly pick-ups', tone: 'plain', days: [] };
  const { records, fakes, env } = await rig(brief);
  const row = JOBS.find((j) => j.id === 'social-order');
  let now = Date.parse('2026-12-23T06:00:00Z');
  const tick = async (hours) => { now += hours * 3_600_000;
    await socialOrderJobs(env, row, C, new Date(now).toISOString(),
      'Asia/Dubai'); };
  const seen = async () => {
    const rec = await records.get('social-order', `${C}/${O}`);
    const count = (name) => fakes.log.filter((x) => x.call === name).length;
    return { pieces: structuredClone(rec.pieces),
      delivered: Boolean(rec.delivered),
      calls: { write: count('write'), repair: count('repair'),
        picture: count('picture') },
      tasks: (await records.list('senior-queue')).map((x) => x.value)
        .filter((x) => x.kind === 'piece-held'),
      lines: (await records.list('client-message')).map((x) => x.value) };
  };
  await S.openSocialOrder(records, { client: C, order: O,
    business: brief.business, count: 3, regulated: false });
  await S.confirmSocialBrief(records, C, O, brief);
  await S.markSocialPaid(records, C, O, testPayment({ client: C, order: O,
    amount: 30000, id: 'walk', nowMs: now }));
  await tick(1);
  await tick(25);
  await tick(1);
  const out = { first: await seen() };
  await tick(2);
  out.later = await seen();
  out.fileFact = async (say) => {
    brief.facts = { hours: [{ say, source: 'brief' }] };
    await tick(25);
    out.now = await seen();
  };
  return out;
}
