// The scheduler's one entry point for production (docs/link/scheduler.md):
// each run takes every client's timed work forward once: follow-up
// reminders, due live checks, queued client messages to the send
// channel. Run it from cron or a platform scheduler, every 10 minutes.
// Idempotent: a second run right after sends and files nothing again.
//   node --import tsx tools/scheduler-tick.mjs <host folder>
//     [--builds dir] [--host-ip a.b.c.d] [--orders dir]
// With --orders, <dir>/<client>/order.json is each client's website
// order file (the flow's own); the order rules read it and share the
// service's records (<host folder>/service).
// The channel here is the development transport (an outbox folder under
// <host folder>/scheduler-out); a real e-mail transport is one more
// implementation of MarketingSendChannel and is chosen by the host.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { openFileHost } from '../packages/host-file/src/index.ts';
import { runScheduler } from '../packages/site-deploy/src/index.ts';
import { fileRecords } from
  '../packages/worker-service/src/records.ts';
import { flowWatch, schedulerDeps } from './lib/scheduler-wiring.mjs';
import { gapDir } from './lib/action-gaps.mjs';
import { auditDue, auditSeat } from './lib/guide-audit.mjs';

const arg = (n) => { const i = process.argv.indexOf(n);
  return i < 0 ? undefined : process.argv[i + 1]; };
const folder = process.argv[2];
if (!folder || folder.startsWith('--')) {
  console.error('usage: scheduler-tick <host folder> [--builds dir] '
    + '[--host-ip ip]');
  process.exit(2);
}
const o = await openFileHost(path.resolve(folder));
if (!o.ok) { console.error(o.message); process.exit(2); }
const out = path.resolve(folder, '..', `${path.basename(folder)}-sched`);
const records = fileRecords(path.join(path.resolve(folder), 'service'));
const d = schedulerDeps({ host: o.host, folder: out, records,
  builds: path.resolve(arg('--builds') ?? 'builds'),
  hostIp: arg('--host-ip'), now: () => new Date().toISOString() });
const orders = arg('--orders');
if (orders) {
  const files = (c) => { const f = path.resolve(orders, c, 'order.json');
    return fs.existsSync(f) ? { [c]: f } : {}; };
  d.orders = flowWatch({ store: o.host.ports.store, records, files });
}
const report = await runScheduler(d);
console.log(JSON.stringify(report));
// the guides running orders found missing are audited once a day (4zo)
const jobs = process.env.MF_JOBS_ROOT;
const audit = jobs ? await auditDue({ dir: gapDir(process.env, jobs),
  ask: await auditSeat(jobs) }) : null;
if (audit) console.log(JSON.stringify({ guideAudit: audit }));
await o.host.close();
