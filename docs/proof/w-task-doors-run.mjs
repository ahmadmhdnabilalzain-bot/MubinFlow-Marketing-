// Proof, on the real worker loop and a real database: a post stops, a
// later post goes through, then the stopped post runs again. The post's
// sender is a stand-in, so nothing is paid, sent or posted.
// Run from the repository root, against an empty database:
//   PROOF_DB=postgres://... node docs/proof/w-task-doors-run.mjs
import '../../tools/lib/open-hold-for-tests.mjs';
import { register } from 'tsx/esm/api';

register();
const at = (p) => import(`../../packages/host-prod/src/${p}.ts`);
const { buildHost, parseConfig, serveWorker } = await at('index');
const { pgRecords } = await at('kv');
const { connectPg } = await import('../../packages/host-pg/src/index.ts');

const parsed = parseConfig({ notifier: { kind: 'scripted' } });
const built = await buildHost(parsed.config, {
  db: await connectPg(process.env.PROOF_DB),
  env: { MARKETING_SECRETS_KEY: '0123456789abcdef'.repeat(4) } });
const h = built.host;
const C = 'demo-bakery';
const say = (l) => console.log(l);
let down = true;
h.queue.handlers['social-post'] = {
  plan: () => ({ needs: [], costCeilingMicros: 0 }),
  run: async (u) => (u.payload.post === 'P1' && down
    ? { ok: false, retryable: false, cause: 'the platform refused' }
    : { ok: true, result: { posted: u.payload.post } }) };
const records = pgRecords(h.db, h.time.iso);
const rows = async () => (await records.list('senior-queue', `${C}/`))
  .map((x) => `${x.key} [${x.value.seat}] ${x.value.status}`);
const state = async (id) => (await h.db.query(
  'select state from queue_units where id = $1', [id])).rows[0]?.state;
const settle = () => new Promise((f) => setTimeout(f, 1500));

const stop = new AbortController();
const run = serveWorker(h, stop.signal);
async function post(name, key) {
  const { unit } = await h.queue.enqueue({ client: C, kind: 'social-post',
    key, payload: { post: name } });
  while (!['done', 'failed'].includes(await state(unit.id))) await settle();
  await settle();
  say(`${name} (${key}): unit ${await state(unit.id)}`);
  for (const r of await rows()) say(`  ${r}`);
}
await post('P1', 'post:P1');
await post('P2', 'post:P2');
down = false;
await post('P1', 'post:P1:r1');
for (const a of await h.alerts.book.list()) {
  say(`alert [${a.agent}] ${a.message}`);
}
await records.put('senior-queue', `${C}/planted`, { client: C,
  seat: 'ghost-agent', status: 'open' });
for (const r of await rows()) say(`after a planted stranger: ${r}`);
stop.abort();
await run;
process.exit(0);
