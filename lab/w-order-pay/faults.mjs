// Planted faults (LEDGER 4lc): break each rule of payment and margin by
// order on purpose, show the test that fails, restore the file, show the
// test pass again.
// Run: node lab/w-order-pay/faults.mjs > lab/w-order-pay/faults.txt
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  '..');
const E = (f) => `cd packages/engine && npx vitest run tests/marketing/${f}`;
const T = (f) => `node --test tools/${f}`;
const FAULTS = [
  ['another order\'s payment counts for this order',
    'packages/engine/src/marketing/pay-gate.ts',
    '.find((x) => x.id === order);', '.find((x) => x.paid);',
    E('pay-order.test.ts')],
  ['a month no longer maps to its order',
    'packages/engine/src/marketing/lifecycle.ts',
    'order: f.order ?? marketingMonthOrder(f.client, f.period),',
    'order: f.order,', E('pay-order.test.ts')],
  ['the build gate ignores the order and passes when any is paid',
    'packages/engine/src/marketing/gates-order.ts',
    'const v = orderPaid(f.order, f.orders);',
    'const v = (f.orders ?? []).some((x) => x.paid) ? { ok: true as const }'
      + ' : orderPaid(f.order, f.orders);',
    E('pay-order.test.ts')],
  ['the flow tool counts another order\'s payment',
    'tools/lib/order-wiring.mjs', 'p.order === id && p.paid === true',
    'p.paid === true', T('order-wiring.test.mjs')],
  ['a job may belong to two orders',
    'tools/lib/usage.mjs', 'if (have !== null && have !== orderId) fail(',
    'if (false) fail(', T('usage-order.test.mjs')],
  ['a metered call forgets its order',
    'tools/lib/usage.mjs', 'order: o.order ?? null, step: c.step,',
    'order: null, step: c.step,', T('usage-order.test.mjs')],
  ['a cost for an unsold order is hidden, not unassigned',
    'packages/engine/src/marketing/agency-margin.ts',
    '(c.order === undefined ? loose : by.get(c.order) ?? loose)[c.kind]',
    '(c.order === undefined ? loose : by.get(c.order) ?? zero())[c.kind]',
    E('order-margin.test.ts')],
  ['an order\'s cost lands in unassigned',
    'packages/engine/src/marketing/agency-margin.ts',
    'by.get(c.order) ?? loose)[c.kind] += f;',
    'loose)[c.kind] += f;', E('order-margin.test.ts')],
  ['the margin forgets a cost kind',
    'packages/engine/src/marketing/agency-margin.ts',
    'const sum = (b: Record<MarketingCostKind, number>) =>\n  KINDS.reduce(',
    'const sum = (b: Record<MarketingCostKind, number>) =>\n  KINDS.slice(1).reduce(',
    E('order-margin.test.ts')],
  ['the order margin command prices another order\'s jobs',
    'tools/lib/order-usage.mjs', 'if (id === order) own.push(',
    'if (id !== null) own.push(', T('order-margin.test.mjs')],
  ['a cost entry replays under a different order',
    'packages/marketing/src/marketing/services/meter-cost.ts',
    '&& old.piece === now.piece && old.order === now.order;',
    '&& old.piece === now.piece;',
    'cd packages/marketing && npx vitest run '
      + 'tests/marketing/services/meter.test.ts'],
];
const sh = (cmd) => spawnSync('bash', ['-c', cmd], { cwd: root,
  encoding: 'utf8' });
const tail = (r) => (r.stdout + r.stderr).split('\n').filter((l) =>
  /^(# (pass|fail))|Tests |FAIL|^not ok/.test(l.trim()))
  .slice(0, 4).join('\n    ');

for (const [name, file, from, to, cmd] of FAULTS) {
  const abs = path.join(root, file);
  const before = fs.readFileSync(abs, 'utf8');
  const after = before.replace(from, to);
  if (after === before) { console.log(`!! no change for: ${name}`); continue; }
  fs.writeFileSync(abs, after);
  const bad = sh(cmd);
  fs.writeFileSync(abs, before);
  const good = sh(cmd);
  console.log(`## fault: ${name}\n  file: ${file}\n  broken: `
    + `${bad.status === 0 ? 'TESTS STILL PASS (bad)' : 'tests fail'}\n    `
    + `${tail(bad)}\n  restored: ${good.status === 0 ? 'tests pass'
      : 'STILL FAILING (bad)'}\n    ${tail(good)}\n`);
}
