#!/usr/bin/env node
// Gap after a cut: node budget-gap.mjs <lines.jsonl> <budget> <ex|inc>
// Each line: {"name":"..","cost":N,"status":"kept|cut|refused|sunk"}
// Costs and the budget are on the stated basis; VAT is 5 per cent.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const VAT = 0.05;
const STAYS = new Set(['kept', 'refused', 'sunk']);
const ALL = new Set([...STAYS, 'cut']);

export function gap(lines, budget, basis = 'ex') {
  let total = 0;
  for (const l of lines) {
    if (!ALL.has(l.status)) throw new Error(`bad status: ${l.status}`);
    if (STAYS.has(l.status)) total += l.cost;
  }
  const k = basis === 'inc' ? 1 / (1 + VAT) : 1;
  const r = (x) => Math.round(x * 100) / 100;
  const ex = total * k;
  const budgetEx = budget * k;
  return {
    stays: r(total),
    gap: r(total - budget),
    ex: { total: r(ex), budget: r(budgetEx), gap: r(ex - budgetEx) },
    inc: {
      total: r(ex * (1 + VAT)),
      budget: r(budgetEx * (1 + VAT)),
      gap: r((ex - budgetEx) * (1 + VAT)),
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, budget, basis] = process.argv.slice(2);
  if (!file || !(Number(budget) >= 0) || !['ex', 'inc'].includes(basis)) {
    console.error('usage: budget-gap.mjs lines.jsonl budget ex|inc');
    process.exit(2);
  }
  const lines = fs.readFileSync(file, 'utf8').split('\n')
    .filter((s) => s.trim()).map((s) => JSON.parse(s));
  console.log(JSON.stringify(gap(lines, Number(budget), basis), null, 2));
}
