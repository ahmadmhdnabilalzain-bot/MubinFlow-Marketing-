// Live run of the order rules (LEDGER 4rg, 4rl, 4rm) over a scratch
// file store, 31 simulated days, the scheduler run once a day. Three
// orders: unpaid and silent, paid and silent, paid with both rounds
// used and no approval. Nothing is sent: messages go to an outbox.
//   node --import tsx tools/w-e2-scenario.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openFileHost } from '../packages/host-file/src/index.ts';
import {
  marketingAskAdjustment, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingOpenJob,
} from '../packages/marketing/src/marketing/index.ts';
import {
  runScheduler, storeOrderWatch,
} from '../packages/site-deploy/src/index.ts';
import { schedulerDeps } from './lib/scheduler-wiring.mjs';

const DAY = 86_400_000, OP = 'operator-own';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w-e2-'));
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
const orderOf = (c) => `${c}-o1`;
const jobs = {};
for (const [i, c] of mk.entries()) {
  await store.create(c, 'client-file', { client: c,
    number: `C-010${i}`, strict: true, createdAt: now() });
  await store.create(c, 'signup-account', { client: c, business: c,
    email: `owner@${c}.example`, createdAt: now() });
  const paid = c !== 'unpaid-silent';
  await store.create(c, 'signup-order', { id: orderOf(c), client: c,
    period: { start: '2026-12-01', end: '2026-12-30', days: 30 },
    tier: 'website', lines: [{ kind: 'service', description: 'Site',
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, creditFils: 0,
    state: paid ? 'paid' : 'awaiting-payment',
    ...(paid ? { paidAt: now() } : {}), notices: [], createdAt: now() });
  const j = await marketingOpenJob(env, { client: c, kind: 'website',
    title: 'Site', order: orderOf(c), by: sys });
  jobs[c] = j.ok ? j.job.number : '';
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
const began = new Date(start).toISOString();
const d = schedulerDeps({ host: o.host, folder: path.join(tmp, 'sched'),
  builds: path.join(tmp, 'builds'), now });
d.orders = storeOrderWatch(store, async (c) => c === c3
  ? { waiting: false, waitingSince: began, lastClientActionAt: began }
  : { waiting: true, owes: { en: 'answer our questions',
    ar: 'الإجابة عن أسئلتنا' }, waitingSince: began,
  lastClientActionAt: began });
const outbox = path.join(tmp, 'sched', 'outbox');
for (let day = 1; day <= 31; day++) {
  skew = day * DAY;
  const r = await runScheduler(d);
  const did = r.clients.filter((c) => c.orders.length > 0);
  for (const c of did) say(`day ${String(day).padStart(2)}  ${c.client}: `
    + c.orders.join('; '));
}
const files = fs.readdirSync(outbox).sort();
const count = (c, re) => files.filter((f) => f.startsWith(`${c}-o1`)
  && re.test(f)).length;
say('\n=== OUTBOX TOTALS after 31 days ===');
for (const c of mk) say(`${c}: ${count(c, /nudge/)} reminder(s), `
  + `${count(c, /closed/)} closing note(s), ${count(c, /issue/)} issue `
  + 'note(s)');
const rec = (n) => fs.existsSync(path.join(tmp, 'sched', 'scheduler', n));
say(`close record filed: ${rec('order-close')}; senior-seat queue `
  + `filed: ${rec('senior-queue')}`);
for (const f of files.filter((x) => /closed|issue/.test(x))) {
  say(`\n--- ${decodeURIComponent(f.replace(/_/g, '%'))}`);
  say(fs.readFileSync(path.join(outbox, f), 'utf8'));
}
say('=== ACTORS FILED ===');
const by = {};
for (const c of mk) {
  const ev = await store.list(c, 'job-history');
  for (const e of ev.ok ? ev.records : []) {
    const k = `${e.record.kind} by ${e.record.by.kind}:${e.record.by.id}`;
    by[k] = (by[k] ?? 0) + 1;
  }
}
for (const [k, n] of Object.entries(by).sort()) say(`${n} x ${k}`);
say(Object.keys(by).some((k) => / by person:/.test(k))
  ? 'PERSON ACTOR!' : 'no person actor was filed');
const ap = await store.list(c3, 'job-approval');
say(`delivery marked accepted: ${ap.ok && ap.records.length > 0}`);
await o.host.close();
fs.rmSync(tmp, { recursive: true, force: true });
