// Live rehearsal (4kg): a paid step that keeps failing, run by the real
// website order job over the real port and picture maker, on a scratch
// copy of an order. The writer and the picture provider are stand-ins, the provider down; the
// days are a simulated clock. Nothing is paid.
// Run from the repository root: S=<dir> node --import tsx <this file>
import '../../../tools/lib/gate-testkit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import * as flow from '../../../tools/visual-flow.mjs';
import { websiteOrderPort }
  from '../../../tools/lib/website-order-port.mjs';
import { conceptOf, makersFor }
  from '../../../tools/lib/website-makers.mjs';
import { approveHeadlines, standInGate }
  from '../../../tools/lib/arabic-headlines.mjs';
import { orderJobs }
  from '../../../packages/worker-service/src/website-order.ts';
import { JOBS } from '../../../packages/worker-service/src/jobs-table.ts';
import { SERVICE_DEFAULTS }
  from '../../../packages/worker-service/src/settings.ts';
import { memoryRecords }
  from '../../../packages/worker-service/src/records.ts';

const S = path.resolve(process.env.S);
const file = path.join(S, 'order.json');
// our own site's order, standing where its pictures are next
const own = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8'));
const later = ['website-visuals', 'website-design', 'website-motion',
  'website-build'];
const before = (x) => !later.includes(x.artifact ?? x);
fs.writeFileSync(file, JSON.stringify({ ...own,
  records: own.records.filter(before), signed: own.signed.filter(before),
  approvals: (own.approvals ?? []).filter(before) }));
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
await approveHeadlines(file, conceptOf(read()), standInGate,
  { jobNumber: 'rehearsal' });
let calls = 0;
const makers = makersFor({ live: true,
  ask: async () => ({ text: 'A flower counter in morning light.' }),
  image: async () => {
    calls += 1;
    throw new Error('the picture service is not answering');
  } });
const port = websiteOrderPort('demo', { o1: file }, flow, false, makers);
const ok = async () => ({ ok: true });
const notify = { put: ok };
const store = { get: async () => ({ ok: false }), acquireRunLease: ok,
  renewRunLease: ok, releaseRunLease: ok,
  list: async () => ({ ok: true, records: [] }) };
let answers = '';
const e = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
  owner: 't', ports: { websiteOrders: port, tellOperations: ok,
    clientAnswered: async () => answers },
  host: { run: {}, ports: { notify, store } } };
const row = JOBS.find((j) => j.id === 'website-order');
let t = Date.parse('2026-12-07T04:00:00Z');
const days = async (n, label) => {
  const before = calls;
  for (let i = 0; i < n; i++, t += 24 * 3_600_000) {
    await orderJobs(e, row, 'demo', new Date(t).toISOString(),
      'Asia/Dubai');
  }
  console.log(`${label}: ${n} days, ${calls - before} paid tries`);
};
process.env.MARKETING_VERSION = 'v1';
await days(30, 'first month');
await days(60, 'two more months, nothing changed');
process.env.MARKETING_VERSION = 'v2';
await days(10, 'after a new version');
answers = 'the client answered';
await days(10, 'after the client answered');
console.log(`all: ${calls} tries; still at ${
  (await port.state('demo', 'o1')).step}`);
process.exit(0);
