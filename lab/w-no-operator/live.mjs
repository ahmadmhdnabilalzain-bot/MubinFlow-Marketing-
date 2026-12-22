// Live proof (4kg): stopped orders through the real service (createService
// over the pilot), the real order jobs, the real search machine and the
// real picture-remake with the flow's own `step`. The doors are stand-ins:
// no paid call, nothing published, no message to a person. From the root:
// S=<empty dir> node --import tsx lab/w-no-operator/live.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const S = process.env.S;
const at = (f) => import(pathToFileURL(path.resolve(f)).href);
const W = 'packages/worker-service';
const { open, addClient, jobsOnly, movingClock, fakeJobs } = await at(
  `${W}/tests/kit.ts`);
const { createService } = await at(`${W}/src/service.ts`);
const { memoryRecords } = await at(`${W}/src/records.ts`);
const { queuedMessages } = await at(`${W}/src/client-messages.ts`);
const search = await at(`${W}/src/search-jobs.ts`);
const adapters = await at(`${W}/src/search-adapters.ts`);
const flow = await at('tools/visual-flow.mjs');
const { afterChanges, roundOf } = await at('tools/lib/picture-remake.mjs');
const { stateOf } = await at('tools/lib/website-state.mjs');
const { approveHeadlines, standInGate } = await at(
  'tools/lib/arabic-headlines.mjs');
const { conceptOf } = await at('tools/lib/website-makers.mjs');

// --- the picture order: a copy of our own site's order at the picture
const STEP = 'website-visuals';
const file = path.join(S, 'order.json');
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
let drawn = 0;
const picture = () => {
  const f = path.join(S, `p${drawn += 1}.png`);
  fs.writeFileSync(f, `picture ${drawn}`);
  return { artifact: STEP, role: 'generation-specialist', kind: 'make',
    round: 1, design: 'card-s-3', files: [f], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, orderFileVersion: 1 };
};
const own = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8'));
const later = [STEP, 'website-design', 'website-motion', 'website-build'];
const before = (x) => !later.includes(x.artifact ?? x);
fs.writeFileSync(file, JSON.stringify({ ...own,
  records: [...own.records.filter(before), picture()],
  signed: own.signed.filter(before),
  approvals: (own.approvals ?? []).filter(before) }));
await approveHeadlines(file, conceptOf(read()), standInGate,
  { jobNumber: 'rehearsal' });

// --- the service
const clock = movingClock('2026-12-07T04:00:00Z');
const say = (m) => console.log(`[${clock.at().slice(5, 16)}] ${m}`);
const client = 'demo-bakery';
const p = await open({ clock: clock.clock });
await addClient(p, client);
let buildWorks = false;
const judge = async () => {
  const order = read();
  const r = await afterChanges({ file, step: STEP, order,
    made: order.records.findLast((x) => x.artifact === STEP),
    review: 'VERDICT: changes-asked\nVersion: s\n- the sky is flat\n', flow,
    deps: { make: async () => ({ records: [picture()] }),
      now: () => Date.parse(clock.at()) } });
  say(`judge (stand-in review), pictures made ${drawn}: ${r.message}`);
  return r;
};
const website = {
  orders: async () => ['o-build', 'o-picture'],
  state: async (_c, o) => (o === 'o-picture' ? stateOf(read())
    : buildWorks ? { step: 'approve' } : { step: 'website-build' }),
  maySpend: async () => ({ ok: true }),
  run: async () => {
    say(`website-build tried: ${buildWorks ? 'works' : 'host down'}`);
    return buildWorks ? { ok: true }
      : { ok: false, code: 'failed', message: 'stand-in host is down' };
  },
  judge,
};
let auditWorks = false;
const approvals = JSON.parse(fs.readFileSync('org/approvals.json', 'utf8'));
const searchPorts = { rules: adapters.searchRules(approvals),
  audit: async (s) => {
    if (!auditWorks) throw new Error('stand-in audit door is down');
    return s === 'audit-onpage' ? [{ id: 'title-missing', level: 'high',
      owner: 'seo-specialist', count: 1,
      evidence: [{ url: 'https://client.example/' }] }] : [];
  }, approve: adapters.gateApprover(), store: async () => undefined };
const records = memoryRecords();
const mails = [];
await search.startSearchOrder(records, client, 'S1',
  'https://client.example/', false);
for (const [s, v] of [['brief'], ['readback', 'yes'], ['payment', 'evt']]) {
  await search.recordClientStep(records, client, 'S1', s, v);
}
const service = createService({ host: jobsOnly(p), records,
  jobs: { ...fakeJobs().ports, websiteOrders: website,
    searchOrders: searchPorts,
    tellOperations: async (m) => { mails.push(m); say(`ops mail: ${
      m.text}`); } } });

const heard = new Set();
async function tick(hours) {
  clock.hours(hours);
  await service.tick();
  for (const m of await queuedMessages(records, client)) {
    if (!heard.has(m.key)) { heard.add(m.key); say(`CLIENT: ${m.en}`); }
  }
}
for (let i = 0; i < 4; i += 1) await tick(0.3);
say('--- one hour on');
await tick(1.1);
await tick(4.1);
say('--- the doors come back');
buildWorks = true;
auditWorks = true;
await tick(24);
await tick(24);

// --- what stands at the end
const order = await records.get('website-order', `${client}/o-build`);
const picked = await records.get('website-order', `${client}/o-picture`);
const found = await records.get('search-order', `${client}/S1`);
const inbox = await p.ports.notify.list(client, { kind: "operator" });
console.log(`\nwebsite build order: step ${order.step}, waits for ${
  order.waiting?.who}`);
console.log(`picture order: round ${roundOf(read(), STEP)}, pictures made ${
  drawn}, signed ${read().signed.includes(STEP)}, waits for ${
  picked.waiting?.who}`);
console.log(`search order: done ${found.done.join(',')}; stuck ${
  found.stuck ?? 'no'}`);
console.log(`operations mails ${mails.length}; operator inbox ${
  inbox?.ok ? inbox.items.length : JSON.stringify(inbox)}`);
await p.close();
process.exit(0);
