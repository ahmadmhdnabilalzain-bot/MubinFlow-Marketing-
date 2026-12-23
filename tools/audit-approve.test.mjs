import assert from 'node:assert/strict';
import test from 'node:test';
import { approveCommand } from './lib/approve-command.mjs';

const run = async (order, opts) => {
  const asked = [];
  const deps = { read: () => structuredClone(order),
    write: (_f, o) => { Object.assign(order, o); },
    needsOf: () => ({ needs: [] }),
    ask: async (i) => { asked.push(i.seat);
      return { verdict: 'approve', reasons: ['ok'] }; } };
  const log = console.log;
  const was = process.exitCode;
  console.log = () => {};
  try { await approveCommand('o.json', 'marketing-strategy', opts, deps); }
  finally { console.log = log; process.exitCode = was; }
  return asked;
};

test('a seat is not asked to sign off a document nobody filed', async () => {
  const order = { signed: [], records: [] };
  assert.deepEqual(await run(order, {}), []);
  assert.deepEqual(order.signed, []);
  assert.equal(order.approvals, undefined);
});
