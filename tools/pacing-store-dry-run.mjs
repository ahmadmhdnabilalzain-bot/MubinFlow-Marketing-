// Free dry run, one proof of three things (owner rule 4wk, LEDGER 4vy):
// a figure behind its pace (1) writes a corrective step into the plan
// records, (2) tells the client once and again in the weekly message,
// and (3) feeds the client's record from the same daily readings the
// dashboard reads. FIXTURE client "demo-bakery", invented days, a
// memory store; no model, no paid call.
//   node --import tsx tools/pacing-store-dry-run.mjs \
//     > docs/verification/pacing-store.txt
import { marketingMemoryHost }
  from '../packages/marketing/src/marketing/index.ts';
import { pacingFor } from '../packages/worker-service/src/figures-pacing.ts';
import { PACING, recordPacing, weeklyPacing }
  from '../packages/worker-service/src/pacing-steps.ts';
import { readClientRecord, fileChannelFigures, barLinesFor }
  from '../packages/worker-service/src/client-memory.ts';
import { queuedMessages }
  from '../packages/worker-service/src/client-messages.ts';
import { memoryRecords }
  from '../packages/worker-service/src/records.ts';

const C = 'demo-bakery';
const add = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`)
  + n * 86_400_000).toISOString().slice(0, 10);
const say = (s = '') => console.log(s);
const h = marketingMemoryHost();
const store = h.ports.store;
await store.create(C, 'connection', { client: C, platform: 'instagram',
  wayIn: 'operator-app', state: 'linked', accountLabelData: 'demo',
  secretRef: 'secret:demo:abcd1234', consents: [],
  updatedAt: '2026-09-01T06:00:00.000Z' });
await store.create(C, 'targets', { client: C, period: '2026-10-01-90d',
  startsOn: '2026-10-01', chosen: 'standard', version: 1,
  computedAt: '2026-09-30T06:00:00.000Z',
  tiers: [{ tier: 'standard', rows: [], noBasisYet: [] }] });
const zero = { views: 0, profileVisits: 0, followers: 0, likes: 0,
  comments: 0, shares: 0, saves: 0, interactions: 0, linkTaps: 0 };
for (let i = 0; i < 45; i += 1) {
  const day = add('2026-09-01', i);
  await store.create(C, 'daily-reading', { client: C,
    platform: 'instagram', day, state: 'read',
    figures: { reach: i < 30 ? 100 : 60, ...zero },
    readAt: `${day}T06:00:00.000Z`,
    source: { platform: 'instagram', via: 'fixture' } });
}
const d = { store, read: async () => ({ ok: false }),
  now: async () => '2026-10-15T08:00:00.000Z' };
const records = memoryRecords();
const e = { records, host: { ports: { notify: { put: async () => ({
  ok: true }) }, store: { get: async () => ({ ok: false }) } } } };

say('PACING STORE DRY RUN: FIXTURE client (invented days), memory store');
say('previous 30-day cycle: 100 reach a day; this cycle so far (day 15): '
  + '60 a day');
say();
const read = await pacingFor(d, C, '2026-10-15');
say(`== 1. The pacing watch reads the days (${read.records.length} `
  + 'step record(s) due) ==');
const n1 = await recordPacing(e, C, read.records, '2026-10-15T08:00:00Z');
const n2 = await recordPacing(e, C, read.records, '2026-10-15T09:00:00Z');
say(`written to the plan records (${PACING}): ${n1} new; the same day `
  + `again: ${n2} new`);
for (const { key, value } of await records.list(PACING)) {
  say(`  ${key}: steps ${value.steps.map((s) => s.kind).join(', ')}; held `
    + `${value.held.length}`);
}
say();
say('== 2. The client is told, once, then in the weekly message ==');
for (const m of await queuedMessages(records, C)) {
  say(`  [${m.key}] ${m.en}`);
}
await weeklyPacing(e, C, '2026-W43', '2026-10-19T08:00:00Z');
const weekly = (await queuedMessages(records, C)).find((m) => m.key
  === 'pacing/week/2026-W43');
say(`weekly message (queued): ${weekly ? weekly.en : 'none'}`);
say();
say('== 3. The same days feed the client record ==');
for (const c of read.channels) {
  await fileChannelFigures(records, C, c.period, c.channel, c.metrics);
  say(`  ${c.channel} ${c.period}: ${JSON.stringify(c.metrics)}`);
}
say(`the record's bar for 2026-10: ${(await barLinesFor(records, C,
  '2026-10')).join(' | ')}`);
say(`pieces in the record: ${(await readClientRecord(records, C)).pieces
  .length}; channel figures: ${(await readClientRecord(records, C))
  .channels.length}`);
