// `visual-flow.mjs floor <order.json> <verdict.json>` (LEDGER 4mg): files
// one verdict of the floor gate. The contract checks it (schema, and that
// its figures follow from its scores) and the rounds run one by one. A
// page's verdict is also filed on the job, where the client's final
// approval reads it; a picture's stays on the order, where the sign-off
// and the send read it. Run with `node --import tsx`.
import { OWNER_ONLY, ownerJudges } from './judge-by.mjs';
import fs from 'node:fs';
import { deliveryCommand } from './delivery-dispatch.mjs';
import { writeAtomic } from './atomic-write.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const refuse = (problems) => {
  for (const b of problems) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
};

export async function floorCommand(file, verdictFile, opts) {
  const c = await import(pkg('contract/src/index.ts'));
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (ownerJudges(order)) return refuse([`floor gate: ${OWNER_ONLY}`]);
  const v = JSON.parse(fs.readFileSync(verdictFile, 'utf8'));
  const ok = c.MarketingFloorVerdict.safeParse(v);
  if (!ok.success) {
    return refuse(ok.error.issues.map((i) => `floor gate: ${i.message}`));
  }
  const bad = c.marketingFloorRoundProblems(order.floor ?? [], v);
  if (bad.length > 0) return refuse(bad);
  if (v.kind === 'page') {
    await deliveryCommand('floor', file, verdictFile, opts);
    if (process.exitCode) return undefined;
  }
  order.floor = [...(order.floor ?? []), v];
  writeAtomic(file, JSON.stringify(order, null, 2) + '\n');
  console.log(`RECORDED floor ${v.kind} ${v.subject} round ${v.round}: `
    + `${v.outcome}${v.falls.length ? ` (${v.falls.map((f) =>
      f.criterion).join(', ')} fell short)` : ''}`);
  return undefined;
}
