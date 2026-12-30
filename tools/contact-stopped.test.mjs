// A step that merely stopped, with nothing sent back to a maker yet, is
// filed for its own agent; contact-unmended.test.mjs holds the other
// kind, a fault left unmended, which goes up. The real job runner; the
// step is a stand-in that breaks. USD 0.
import './lib/open-hold-for-tests.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');

const leased = (store) => Object.assign(Object.create(store), {
  acquireRunLease: async () => ({ ok: true }),
  renewRunLease: async () => ({ ok: true }),
  releaseRunLease: async () => ({ ok: true }) });
const at = (min) => new Date(Date.UTC(2026, 11, 28, 8, min)).toISOString();

test('a step that merely stopped is filed for its own agent', async () => {
  const records = memoryRecords();
  const env = { records, settings: SERVICE_DEFAULTS, owner: 't',
    host: { run: {}, ports: { store: leased(marketingMemoryStore()),
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: { orders: async () => ['o1'],
        state: async () => ({ step: 'bar-compare' }),
        maySpend: async () => ({ ok: true }),
        run: async () => ({ ok: false, code: 'failed',
          message: 'the browser would not start' }) } } };
  for (const min of [0, 20, 40, 61, 90, 150]) {
    await runJobs(env, 'cafe', at(min));
  }
  const matter = await records.get('senior-queue',
    'cafe/triage/website-order:o1/o1:bar-compare');
  assert.equal(matter?.status, 'open');
  assert.equal(matter.seat, 'creative-director');
});
