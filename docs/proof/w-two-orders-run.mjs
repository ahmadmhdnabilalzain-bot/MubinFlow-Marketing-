// Proof on a real database: one client, two orders in one month whose
// calendars use the same slot numbers. The real calendar door
// (artifact_submit), the real finishing tool, the real post making, the
// real release queue and the real action worker run over PostgreSQL.
// Stand-ins: the platform (nothing is posted), the finishing engine, the
// people signed in, and the signed documents an order files.
// Run from the repository root, against an empty database:
//   PROOF_DB=postgres://... node docs/proof/w-two-orders-run.mjs
import '../../tools/lib/points-stand-in.mjs';
import '../../tools/lib/open-hold-for-tests.mjs';
import { register } from 'tsx/esm/api';

register();
const from = (p) => import(`../../packages/${p}.ts`);
const { buildHost, parseConfig } = await from('host-prod/src/index');
const { connectPg } = await from('host-pg/src/index');
const M = await from('marketing/src/marketing/index');
const T = 'marketing/tests/marketing/services/';
const { submission } = await from(`${T}m2a-kit`);
const { createCited, fileInputs } = await from(`${T}inputs-kit`);
const { document } = await from(`${T}people-kit`);
const { paidOrder } = await from(`${T}paid-kit`);
const { marketingPieceIdFor } = await from(
  'marketing/src/marketing/services/piece-id');

const ok = (w, what) => {
  if (!w.ok) throw new Error(`${what}: ${w.message}`);
  return w;
};
const db = await connectPg(process.env.PROOF_DB);
const parsed = parseConfig({ notifier: { kind: 'scripted' } });
const built = await buildHost(parsed.config, { db,
  env: { MARKETING_SECRETS_KEY: '0123456789abcdef'.repeat(4) } });
if (!built.ok) throw new Error(built.message);
const host = M.marketingMemoryHost();
const linked = host.ports.store;
host.ports.store = built.host.ports.store;
const { client: C } = await M.marketingSeedClient(host);
const S = host.ports.store;
// the stand-in platform keeps its links apart: what it offers goes to it,
// and its links come beside the rest
for (const c of (await S.list(C, 'capability')).records) {
  ok(await linked.create(C, 'capability', c.record), 'capability');
}
for (const c of (await linked.list(C, 'connection')).records) {
  const w = await S.create(C, 'connection', c.record);
  if (!w.ok) throw new Error(w.message);
}
const say = (l) => console.log(l);
const PERIOD = '2026-12-01-31d';
const J1 = 'C-0001-J001', J2 = 'C-0001-J002';
const SLOT = 'rim_202702_001', KEY = 'rim-202702-001';
const r = { client: C, host, ports: host.ports };
const made = 'social-media-manager';

ok(await S.create(C, 'client-file', { client: C, number: 'C-0001',
  strict: false, createdAt: '2026-12-01T09:00:00Z' }), 'client file');
for (const [n, number] of [[1, J1], [2, J2]]) {
  ok(await S.create(C, 'job', { client: C, number, n, kind: 'website',
    title: `Order ${n}`, openedBy: { kind: 'client', id: 'u1' },
    openedAt: '2026-12-01T09:00:00Z' }), 'job');
}
await paidOrder(r);

const flagger = M.marketingFlagger({ ...host.ports,
  classifier: M.marketingScriptedClassifier(() => undefined) });
let film = 0, job = J1;
const runner = async (q) => ({ ok: true, out: { frames: [], measures: {},
  device: 'cpu', machineMs: 1, pictures: [{ profile:
    'instagram.carousel-item', ref: (await host.ports.files.put(C,
      { purpose: 'other', extension: 'jpg', bytes: new TextEncoder()
        .encode(`picture of ${job} ${++film}`) })).ref }] } });
const tools = M.marketingToolHost(host.ports, flagger,
  { finish: { runner, jobs: M.marketingMemoryFinishJobs() } });
const runOf = (agent, artifact, jobNumber) => {
  const keyed = artifact === 'content-calendar' ? {} : { key: KEY };
  const step = { kind: 'start', artifact, version: 1, period: PERIOD,
    by: agent, ...keyed };
  return { client: C, agent, step, task: { id: M.marketingKeyedId(
    jobNumber, M.marketingTaskId(C, step)), client: C, agent, artifact,
  step: 'start', version: 1, ...keyed,
  todo: M.marketingTodoOf(step), builtFrom: [], period: PERIOD,
  jobNumber, state: 'running', createdAt: host.test.clock.peek() } };
};

say('1. the calendar door');
const cal = submission('content-calendar', 1, 'draft', C, true);
await fileInputs(r, 'content-calendar', C);
for (const jobNumber of [J1, J2]) {
  const got = await tools.forRun(runOf(made, 'content-calendar',
    jobNumber)).call('artifact_submit', {
    ...cal });
  say(`  ${jobNumber}: ${got.ok ? 'filed' : got.message}`);
}

say('2. calendars as records filed before the rule, with the same ids');
const released = { status: 'released', clientApproval: { name:
  'Sam Owner', role: 'founder', date: '2026-12-05', proof: 'signed in' },
release: { by: 'Sam Owner', date: '2026-12-05', level: 1 } };
const signed = { signOff: { by: 'creative-director', date: '2026-12-05' } };
const file = async (name, jobNumber, more = {}, key) => {
  const d = document(name, C, more);
  // Latin words, so no Arabic check by a model stands before the release
  if (name === 'copy-deliverable') {
    d.body = JSON.parse(JSON.stringify(d.body)
      .replace(/[\u0600-\u06FF]/g, 'a'));
  }
  // the plan designs the picture for the feed's ratio
  if (name === 'production-plan') {
    Object.assign(d.body.piece, { kind: 'picture', ratios: ['4:5'] });
  }
  ok(await createCited(S, C, { ...d, ...(key ? { key } : {}), jobNumber,
    period: PERIOD }), `${name} ${jobNumber}`);
};
const queue = M.marketingQueue(host.ports, async () => ({
  ...M.marketingFixture('operator-settings') }));
const owner = host.test.identity.signIn({ userId: 'u-owner-1',
  name: 'Sam Owner', role: 'client-owner' }, C).session;
const posts = async () => (await S.list(C, 'post')).records
  .map((x) => x.record).filter((p) => p.jobNumber);

for (const jobNumber of [J1, J2]) {
  job = jobNumber;
  // order 1's calendar is the one the door filed, now released; order 2's
  // is stored as it could be before the rule
  if (jobNumber === J1) {
    const had = (await S.list(C, 'document', (d) => d.jobNumber === J1
      && d.envelope.artifact === 'content-calendar')).records[0];
    const d = document('content-calendar', C, released);
    ok(await S.replace(C, 'document', { ...had.record,
      envelope: d.envelope, body: d.body }, had.version), 'release');
  } else await file('content-calendar', jobNumber, released);
  await file('production-plan', jobNumber, signed, KEY);
  await file('design-deliverable', jobNumber, signed, KEY);
  await file('copy-deliverable', jobNumber, signed, KEY);
  const timeline = (await host.ports.files.put(C, { purpose: 'other',
    extension: 'json', bytes: new TextEncoder()
      .encode(`{"order":"${jobNumber}","cut":"first"}`) })).ref;
  const editor = tools.forRun(runOf('graphic-designer',
    'design-deliverable', jobNumber));
  const act = await editor.call('film_finish', { client: C, piece: KEY,
    act: 'export-picture', key: 'export-key-1', timeline,
    profiles: ['instagram.carousel-item'] });
  if (!act.ok) throw new Error(`export ${jobNumber}: ${act.message}`);
  const end = await editor.call('film_finish', { client: C, piece: KEY,
    act: 'wait', job: act.output.job });
  say(`  ${jobNumber} export: ${end.output?.state ?? end.message}`
    + (end.output?.why ? ` (${end.output.why})` : ''));
  const out = (await M.marketingMakePosts(S, C))
    .filter((x) => x.slot === SLOT).slice(jobNumber === J1 ? 0 : 1);
  say(`  ${jobNumber} making: ${out.map((x) => x.post ? 'post made'
    : x.why).join('; ')}`);
}

say('3. the client releases each post and the worker sends it');
const acts = (await S.list(C, 'action')).records.map((x) => x.record);
const mine = (await posts()).filter((p) => acts.some(
  (a) => a.payload.ref === p.id));
const due = mine.map((p) => p.dueAt).sort()[0];
for (const c of (await S.list(C, 'capability')).records) {
  await S.replace(C, 'capability', { ...c.record,
    quota: { amount: 100, per: 'day', heldBy: 'account' } }, c.version);
}
const waiting = acts.filter((a) => mine.some((p) => p.id
  === a.payload.ref));
const got = await queue.release({ session: owner, client: C,
  shown: waiting.map((a) => ({ action: a.id, hash: a.payload.hash })) });
say(`  release: ${got.ok ? `${waiting.length} actions` : got.message}`);
await paidOrder(r, { start: '2027-02-01', days: 28 });
host.test.clock.set(new Date(Date.parse(due) + 60_000).toISOString());
const worker = M.marketingWorker(host.ports, host.capabilities.worker);
const ran = await worker.runClient({ client: C });
say(`  worker: ${JSON.stringify(ran.results?.map((x) => x.code
  ?? x.outcome))}`);

say('4. what each order\'s post carries');
for (const p of (await posts()).sort((a, b) =>
  a.jobNumber.localeCompare(b.jobNumber))) {
  const words = [];
  for (const f of p.media) {
    const b = await host.ports.files.read(C, f);
    words.push(new TextDecoder().decode(b.bytes));
  }
  const piece = await marketingPieceIdFor(S, C, KEY, 'design-deliverable',
    { jobNumber: p.jobNumber, period: PERIOD });
  say(`  ${p.jobNumber}: post ${p.id.slice(0, 8)}, piece ${
    piece.slice(0, 8)}, state ${p.state}, file holds "${words.join()}"`);
}
await db.close?.();
process.exit(0);
