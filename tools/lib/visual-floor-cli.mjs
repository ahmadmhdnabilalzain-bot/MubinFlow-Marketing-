// `visual-flow.mjs visual-floor <order.json> <verdict.json>` (LEDGER
// 4nt): files one verdict of the floor beside the whole reference list
// on the order, where the sign-off and the send read it. The contract
// checks it (its figures follow from its scores) and it must name every
// reference of its kind that has pictures. Run with `node --import tsx`.
import { OWNER_ONLY, ownerJudges } from './judge-by.mjs';
import fs from 'node:fs';
import { deliveryCommand } from './delivery-dispatch.mjs';
import { coverageProblems, evidenceNow } from './visual-floor.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const refuse = (problems) => {
  for (const b of problems) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
};

export async function visualFloorCommand(file, verdictFile, opts = {}) {
  const c = await import(pkg('contract/src/index.ts'));
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (ownerJudges(order)) return refuse([`floor gate: ${OWNER_ONLY}`]);
  const v = JSON.parse(fs.readFileSync(verdictFile, 'utf8'));
  const ok = c.MarketingVisualVerdict.safeParse(v);
  if (!ok.success) {
    return refuse(ok.error.issues.map((i) => `floor of the whole list: `
      + i.message));
  }
  const gaps = coverageProblems(v, evidenceNow(), undefined,
    order.sector);
  if (gaps.length > 0) {
    return refuse(gaps.map((g) => `floor of the whole list: ${g}`));
  }
  if (v.kind === 'page') {
    await deliveryCommand('file-visual-floor', file, verdictFile, opts);
    if (process.exitCode) return undefined;
  }
  order.visualFloor = [...(order.visualFloor ?? []), v];
  fs.writeFileSync(file, JSON.stringify(order, null, 2) + '\n');
  console.log(`RECORDED visual floor ${v.kind} ${v.subject} ${v.version}`
    + `: ${v.outcome}${v.falls.length ? ` (${v.falls.map((f) =>
      f.criterion).join(', ')} fell short)` : ''}`);
  return undefined;
}
