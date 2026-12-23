// Stress test of agency cash over 12 months for named downside cases.
// See library/l5/scenarios.md. Amounts in dirhams per month.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export function run(plan, sc) {
  const at = sc.atMonth ?? 1;
  const gone = new Set(sc.lose ?? []);
  const factor = sc.revenueFactor ?? 1;
  const delay = sc.collectionDelayMonths ?? 0;
  const base = Object.values(plan.clients).reduce((s, x) => s + x, 0);
  const lost = [...gone].reduce((s, n) => s + (plan.clients[n] ?? 0), 0);
  const billed = (m) => (m < at ? base : (base - lost) * factor);
  let cash = plan.cash; let low = cash; let lowMonth = 0; let negative = null;
  for (let m = 1; m <= 12; m += 1) {
    const src = m - delay;
    const received = m < at ? billed(m) : (src < at ? 0 : billed(src));
    const model = plan.modelCost * (m < at ? 1 : (sc.modelCostFactor ?? 1));
    cash += received - plan.fixed - model - plan.variablePct * received;
    if (cash < low) { low = cash; lowMonth = m; }
    if (cash < 0 && negative === null) negative = m;
  }
  const floor = plan.floorMonths * (plan.fixed + plan.modelCost);
  return { name: sc.name, low: Math.round(low), lowMonth,
    firstNegativeMonth: negative, end: Math.round(cash),
    belowFloor: low < floor, floor };
}

export function stress(plan) {
  return plan.scenarios.map((s) => run(plan, s));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const r of stress(plan)) {
    console.log(`${r.name}: lowest ${r.low} in month ${r.lowMonth}, `
      + (r.firstNegativeMonth ? `cash out month ${r.firstNegativeMonth}`
        : 'never negative') + (r.belowFloor ? ', BELOW FLOOR' : ', ok'));
  }
}
