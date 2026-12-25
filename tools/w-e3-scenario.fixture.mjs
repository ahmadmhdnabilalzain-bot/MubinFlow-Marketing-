// Live run (LEDGER 4kg, 4rg, 4rm, 4rv): real filed order files go
// through the real website-order job and the scheduler over 31
// simulated days, over a scratch file store. Orders: unpaid and silent;
// paid and silent; paid with both rounds used and no approval. The
// order job and the scheduler share one record folder, as in service.
// Nothing is sent: messages go to an outbox folder.
//   node --import tsx tools/w-e3-scenario.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openFileHost } from '../packages/host-file/src/index.ts';
import {
  marketingAskAdjustment, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingOpenJob,
} from '../packages/marketing/src/marketing/index.ts';
import { runScheduler } from '../packages/site-deploy/src/index.ts';
import { orderJobs } from
  '../packages/worker-service/src/website-order.ts';
import { fileRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS } from
  '../packages/worker-service/src/settings.ts';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { flowWatch, schedulerDeps } from './lib/scheduler-wiring.mjs';
import { testPayment } from './lib/social-order-pay.mjs';

const DAY = 86_400_000, OP = 'operator-own';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w-e3-'));
const say = (s) => process.stdout.write(`${s}\n`);
const sys = { kind: 'system', id: 'scenario' };
const o = await openFileHost(path.join(tmp, 'host'));
if (!o.ok) throw new Error(o.message);
const store = o.host.ports.store;
let skew = 0, t = 0;
const start = Date.UTC(2026, 11, 1, 9, 0, 0);
const now = () => new Date(start + skew + 1000 * t++).toISOString();
const env = { store, now };
await store.create(OP, 'client-number', { client: OP, n: 7, owner: OP,
  at: now() });
const mk = ['unpaid-silent', 'paid-silent', 'rounds-no-approval'];
const jobs = {}, orderDir = path.join(tmp, 'orders');
for (const [i, c] of mk.entries()) {
  await store.create(c, 'client-file', { client: c, number: `C-020${i}`,
    strict: true, createdAt: now() });
  await store.create(c, 'signup-account', { client: c, business: c,
    email: `owner@${c}.example`, createdAt: now() });
  const j = await marketingOpenJob(env, { client: c, kind: 'website',
    title: 'Site', by: sys });
  jobs[c] = j.ok ? j.job.number : '';
  const id = `ord-${c}`, paid = c !== 'unpaid-silent';
  fs.mkdirSync(path.join(orderDir, c), { recursive: true });
  fs.writeFileSync(path.join(orderDir, c, 'order.json'), JSON.stringify({
    orderId: id, job: jobs[c], client: c,
    payments: paid ? [testPayment({ client: c, order: id, amount: 100,
      id: `e3-${c}` })] : [],
    ...(c === 'rounds-no-approval' ? { signed: ['website-build'] }
      : {}) }));
}
const c3 = 'rounds-no-approval';
for (let r = 1; r <= 2; r++) {
  const a = await marketingAskAdjustment(env, sys, { client: c3,
    jobNumber: jobs[c3], request: `change ${r}` });
  await marketingAdjustmentMade(env, { client: c3, job: jobs[c3],
  round: a.round }, { kind: 'agent', id: 'web-developer' }, 'done');
await marketingAdjustmentReviewed(env, { client: c3, job: jobs[c3],
  round: a.round }, { kind: 'agent', id: 'quality-reviewer' },
  'approved', 'done');
  skew += DAY;
}
const records = fileRecords(path.join(tmp, 'service'));
const files = (c) => ({ [c]: path.join(orderDir, c, 'order.json') });
const d = schedulerDeps({ host: o.host, folder: path.join(tmp, 'sched'),
  builds: path.join(tmp, 'builds'), now, records });
d.orders = flowWatch({ store, records, files });
const fake = { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
  store: { get: async () => ({ ok: false }),
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) },
  audit: { append: async () => ({ ok: true }) }, connector: {},
  clock: {} } };
const row = { id: 'website-order', every: 'order', hour: 0, what: '' };
const outbox = path.join(tmp, 'sched', 'outbox');
let closedSeen = false;
for (let day = 1; day <= 31; day++) {
  skew = day * DAY;
  const at = new Date(start + skew).toISOString();
  for (const c of mk) {
    const ports = { websiteOrders: websiteOrderPort(c, files(c), null,
      true) };
    await orderJobs({ host: fake, ports, records, settings:
      SERVICE_DEFAULTS, owner: 'live-run' }, row, c, at, 'Asia/Dubai');
  }
  const r = await runScheduler(d);
  for (const c of r.clients.filter((x) => x.orders.length > 0
    && /closed|issue/.test(x.orders.join()))) {
    say(`day ${String(day).padStart(2)}  ${c.client}: `
      + c.orders.join('; '));
    closedSeen = true;
  }
}
const files2 = fs.readdirSync(outbox).sort();
const n = (c, re) => files2.filter((f) => f.startsWith(`${c}_2F`)
  && re.test(f)).length;
say('\n=== OUTBOX after 31 days (reminders, closing and issue notes) ===');
for (const c of mk) say(`${c}: ${n(c, /nudge/)} reminder(s), `
  + `${n(c, /closed/)} closing note(s), ${n(c, /issue/)} issue note(s)`);
say(`worker stage notes handed on: ${files2.filter((f) =>
  f.startsWith('note_')).length}`);
say(`messages in outbox: ${files2.length}`);
const rec = async (c) => (await records.get('website-order',
  `${c}/${c}`)) ?? {};
for (const c of mk) say(`${c}: flow record closed = ${!!(await rec(c))
  .closed}`);
say('\n=== WHAT THE CLIENT APP READS (history of each job) ===');
for (const c of mk) {
  const ev = await store.list(c, 'job-history');
  const kinds = (ev.ok ? ev.records : []).map((e) => e.record.kind);
  say(`${c}: stage = ${kinds.includes('closed') ? 'closed' : 'open'}`
    + ` (client app shows the new-order line when closed)`);
}
const stage = async (c) => (await store.list(c, 'job-history'))
  .records.some((e) => e.record.kind === 'closed');
say('\n=== STEPS AFTER THE CLOSE ===');
const before = JSON.stringify(await rec('paid-silent'));
skew = 40 * DAY;
const at = new Date(start + skew).toISOString();
const c2 = 'paid-silent';
await orderJobs({ host: fake, ports: { websiteOrders: websiteOrderPort(c2,
  files(c2), null, true) }, records, settings: SERVICE_DEFAULTS,
owner: 'live-run' }, row, c2, at, 'Asia/Dubai');
say(`order record unchanged by a later order-job pass: ${
  before === JSON.stringify(await rec(c2))}`);
say('\n=== ACTORS FILED ===');
const by = {};
for (const c of mk) {
  const ev = await store.list(c, 'job-history');
  for (const e of ev.ok ? ev.records : []) {
    const k = `${e.record.kind} by ${e.record.by.kind}:${e.record.by.id}`;
    by[k] = (by[k] ?? 0) + 1;
  }
}
for (const [k, v] of Object.entries(by).sort()) say(`${v} x ${k}`);
say(Object.keys(by).some((k) => / by person:/.test(k))
  ? 'PERSON ACTOR!' : 'no person actor was filed');
say(`closed jobs: paid-silent=${await stage(c2)}, unpaid-silent=${
  await stage('unpaid-silent')}`);
await o.host.close();
fs.rmSync(tmp, { recursive: true, force: true });
