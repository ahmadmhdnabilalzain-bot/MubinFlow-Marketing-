// Proof on the real worker loop and a real database. The scheduling
// order makes both posts' units itself (schedule-order.ts, through
// post-units.ts), the host's enqueue door takes them, and the post
// handler sends them. Stand-ins: the scheduling connector (a fake, so
// nothing is posted or paid) and the client's order.
// Run from the repository root, against an empty database:
//   PROOF_DB=postgres://... node docs/proof/w-task-doors-run.mjs
import '../../tools/lib/points-stand-in.mjs';
import '../../tools/lib/open-hold-for-tests.mjs';
import { register } from 'tsx/esm/api';

register();
const from = (p) => import(`../../packages/${p}.ts`);
const { buildHost, parseConfig, serveWorker } = await from(
  'host-prod/src/index');
const { pgRecords } = await from('host-prod/src/kv');
const { connectPg } = await from('host-pg/src/index');
const { postHandler } = await from(
  'worker-service/src/schedule-post-handler');
const { postUnitOf } = await from('queue/src/post-units');
const { rig, piece } = await from('worker-service/tests/schedule-kit');

const AT = '2026-12-21T06:00:00Z';
const db = await connectPg(process.env.PROOF_DB);
const parsed = parseConfig({ notifier: { kind: 'scripted' },
  queue: { idleMs: 200 } });
// the host's clock runs on from the order's own date
const from0 = Date.parse(AT) - Date.now();
const built = await buildHost(parsed.config, { db,
  now: () => Date.now() + from0,
  env: { MARKETING_SECRETS_KEY: '0123456789abcdef'.repeat(4) } });
if (!built.ok) throw new Error(built.message);
const h = built.host;
const C = 'demo-bakery';
const say = (l) => console.log(l);

const signed = (fingerprint) => ({ how: 'client-signed-in',
  at: '2026-12-20T09:00:00Z', fingerprint });
// a paid order for the month, so the spend rule lets the posts go
const paid = await h.ports.store.create(C, 'signup-order', { id: 'o1',
  client: C, period: { start: '2026-12-01',
    end: '2026-12-30', days: 30 }, lines: [{ kind: 'service',
    description: 'Social package', quantity: 1, unitFils: 1,
    netFils: 1 }], netFils: 1, grossFils: 1, state: 'paid', session: 'cs',
  notices: [], createdAt: AT });
if (!paid.ok) throw new Error(paid.message);

const both = [
  piece({ approval: signed('f1') }),
  piece({ id: 's2', fingerprint: 'f2', caption: 'Warm rolls at noon',
    approval: signed('f2') }),
];
const r = rig({ pieces: both, cfg: { campaign: false } });
r.e.records = pgRecords(db, h.time.iso);
const made = [];
r.ports.enqueue = async (u) => {
  made.push(u);
  await h.queue.enqueue({ client: u.client, kind: u.kind,
    key: u.uniqueKey, payload: u.payload,
    ...(u.notBeforeMs ? { notBeforeMs: u.notBeforeMs } : {}) });
};
h.queue.handlers['social-post'] = postHandler(r.e, r.ports, () => AT);

const rows = async () => (await pgRecords(db, h.time.iso)
  .list('senior-queue', `${C}/stopped/`))
  .map((x) => `${x.key} [${x.value.seat}] ${x.value.status}`);
const units = async () => (await db.query('select unique_key as key, '
  + 'state, last_cause as cause from queue_units where kind = '
  + "'social-post' order by seq")).rows;
const settle = () => new Promise((f) => setTimeout(f, 1500));
async function show(title) {
  while ((await units()).some((u) => !['done', 'failed']
    .includes(u.state))) await settle();
  await settle();
  say(title);
  for (const u of await units()) {
    say(`  unit ${u.key}: ${u.state}${u.state === 'failed'
      ? ` (${u.cause})` : ''}`);
  }
  for (const x of await rows()) say(`  row ${x}`);
}

await r.tick(AT);
say(`the order made ${made.length} posts on ${made
  .map((u) => u.payload.platform).join(', ')}`);
// the second post is taken from the order before it is sent
r.state.pieces = [both[0]];
const stop = new AbortController();
const run = serveWorker(h, stop.signal, { wiring: { steps: [] } });
await show('first run: the second post is refused');
r.state.pieces = both;
const [one, two] = made.map((u) => u.payload);
for (const [p, name] of [[one, 'the first post sent again'],
  [two, 'the second post sent again']]) {
  const u = postUnitOf(C, { ...p, attempt: p.attempt + 1 }, 0);
  await h.queue.enqueue({ client: C, kind: u.kind, key: u.uniqueKey,
    payload: u.payload });
  await show(`${name}, under a new key`);
}
say(`posts the fake connector holds: ${r.fake.posts.size}`);
for (const a of await h.alerts.book.list()) {
  say(`alert [${a.agent}] ${a.message}`);
}
stop.abort();
await run;
process.exit(0);
