// Planted faults (LEDGER 4lc): break each rule on purpose, show the test
// that fails, restore the file, show the test pass again.
// Run: node lab/w-order-wiring/faults.mjs > lab/w-order-wiring/faults.txt
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  '..');
const T = 'node --test tools/order-wiring.test.mjs tools/website-flow.test.mjs';
const E = 'cd packages/engine && npx vitest run '
  + 'tests/marketing/gates-website-order.test.ts';
const C = (f) => `cd packages/contract && npx vitest run tests/${f}`;
const FAULTS = [
  ['the build no longer waits for payment', 'org/lifecycle/execution.json',
    '      "needsPaid": true,\n', '', ['gen:policy'], E],
  ['motion is made for a static site', 'org/lifecycle/production.json',
    /      "onlyWhen": \{[\s\S]*?\n      \},\n/, '', ['gen:policy'], E],
  ['the concept starts with no council record',
    'org/lifecycle/production.json',
    /,\n {8}\{ "artifact": "council-record", "status": "signed-off" \}\n {6}\]/,
    '\n      ]', ['gen:policy'], E],
  ['a step builds on a design other than the pick',
    'tools/lib/order-wiring.mjs',
    'return rec?.design === pick ? []', 'return true ? []', [], T],
  ['the owner picks on a client job', 'tools/lib/step-loop.mjs',
    "if (pick?.by?.role !== who) {", 'if (false) {', [], T],
  ['our own site skips payment without a recorded stand-in',
    'tools/lib/order-wiring.mjs',
    "order?.ownSite === true && Boolean(order?.standIn?.file)",
    'order?.ownSite === true', [], T],
  ['a pick off the creative director\'s shortlist is accepted',
    'packages/contract/src/marketing-art-website-concept-pictures.ts',
    '    checkShortlist(b, b.shortlist, p.pick, ctx);', '',
    [], C('marketing-art-website-concept-pictures.test.ts')],
  ['the owner chooses motion on a client job',
    'packages/contract/src/marketing-art-website-motion-choice.ts',
    'if (c.decidedBy.role !== want) {', 'if (false) {', [],
    C('marketing-art-website-motion-choice.test.ts')],
  ['a council on one vendor is accepted',
    'packages/contract/src/marketing-art-council-record.ts',
    'if (vendors.size < MARKETING_COUNCIL_MIN_VENDORS) {', 'if (false) {', [],
    C('marketing-art-council-record.test.ts')],
];
const sh = (cmd) => spawnSync('bash', ['-c', cmd], { cwd: root,
  encoding: 'utf8' });
const tail = (r) => (r.stdout + r.stderr).split('\n').filter((l) =>
  /^(# (pass|fail))|Tests |FAIL|^not ok/.test(l.trim()))
  .slice(0, 4).join('\n    ');

for (const [name, file, from, to, regen, cmd] of FAULTS) {
  const abs = path.join(root, file);
  const before = fs.readFileSync(abs, 'utf8');
  const after = before.replace(from, to);
  if (after === before) { console.log(`!! no change for: ${name}`); continue; }
  fs.writeFileSync(abs, after);
  for (const g of regen) sh(`npm run -s ${g}`);
  const bad = sh(cmd);
  fs.writeFileSync(abs, before);
  for (const g of regen) sh(`npm run -s ${g}`);
  const good = sh(cmd);
  console.log(`## fault: ${name}\n  file: ${file}\n  broken: `
    + `${bad.status === 0 ? 'TESTS STILL PASS (bad)' : 'tests fail'}\n    `
    + `${tail(bad)}\n  restored: ${good.status === 0 ? 'tests pass'
      : 'STILL FAILING (bad)'}\n    ${tail(good)}\n`);
}
