#!/usr/bin/env node
// Usage: node tools/done-gate.mjs [dir]  (default org/acceptance)
// Exit 1 and print every problem when any record fails (LEDGER 4st).
import { gateProblems } from './lib/done-gate.mjs';
import { ownerPathGate } from './lib/owner-path.mjs';

const dir = process.argv[2] || 'org/acceptance';
const problems = [...gateProblems(dir), ...ownerPathGate(dir)];
if (problems.length) {
  for (const p of problems) console.log(`FAIL ${p}`);
  console.log(`${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`done-gate: ${dir} ok`);
