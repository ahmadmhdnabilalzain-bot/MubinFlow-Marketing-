// A contact fault nobody mends is never silent: the step files no row of
// its own, so after the third failed run the job's matter reaches the
// operations manager with the finding's words. The real job runner and
// step; the seats and the builder are stand-ins. USD 0.
import './lib/open-hold-for-tests.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { site, FAULT } from './lib/contact-testkit.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';

const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');

const leased = (store) => Object.assign(Object.create(store), {
  acquireRunLease: async () => ({ ok: true }),
  renewRunLease: async () => ({ ok: true }),
  releaseRunLease: async () => ({ ok: true }) });
const at = (min) => new Date(Date.UTC(2026, 11, 28, 8, min)).toISOString();

/** The host over the real website port of one order. */
function host(w) {
  const port = websiteOrderPort('us', { o1: w.file }, {}, false, {
    'bar-compare': { ...w.deps, loop: config(false) },
    'website-build': async () => ({ ok: false, code: 'failed', told: true,
      message: 'no mend' }) });
  const records = memoryRecords();
  const env = { records, settings: SERVICE_DEFAULTS, owner: 't',
    host: { run: {}, ports: { store: leased(marketingMemoryStore()),
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: { orders: async () => ['o1'],
        state: async () => ({ step: 'bar-compare' }),
        maySpend: async () => ({ ok: true }),
        run: () => port.run('us', 'o1', 'bar-compare') } } };
  return { records, tick: (min) => runJobs(env, 'cafe', at(min)) };
}

test('a fault left unmended reaches the operations manager', async () => {
  const w = site({ findings: [{ ...FAULT, owner: 'web-developer' }] });
  const h = host(w);
  for (const min of [0, 20, 40, 61, 90, 150]) await h.tick(min);
  const matter = await h.records.get('senior-queue',
    'cafe/triage/website-order:o1/o1:bar-compare');
  assert.equal(matter?.status, 'open');
  assert.equal(matter.seat, 'operations-manager');
  assert.match(matter.reasons.join(' '), /Vague call/);
});
