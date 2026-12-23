#!/usr/bin/env node
// Ages unpaid invoices from their due dates and says which chase step
// applies. Input: lines "ref,amount,issueDate,dueDate" (ISO dates).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const DAY = 86400000;
export const STEPS = [[60, 'counsel letter'], [30, 'formal letter'],
  [21, 'sponsor call'], [14, 'statement'], [7, 'call'], [1, 'reminder'],
  [0, 'due today']];

// The UAE is UTC+4 all year.
export const dubaiDay = (now = Date.now()) =>
  new Date(now + 4 * 3600000).toISOString().slice(0, 10);
export function ageInvoice(inv, today) {
  const due = Date.parse(inv.due);
  const issued = Date.parse(inv.issued);
  if (Number.isNaN(due) || Number.isNaN(issued) || due < issued) {
    return { ref: inv.ref, error: 'bad dates' };
  }
  const late = Math.floor((Date.parse(today) - due) / DAY);
  const sinceIssue = Math.floor((Date.parse(today) - issued) / DAY);
  const step = late < 0 ? 'not due' : STEPS.find(([d]) => late >= d)[1];
  return { ref: inv.ref, amount: inv.amount, late: Math.max(late, 0), step,
    vatReliefAsk: sinceIssue > 180 };
}

export function parse(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean)
    .map((l) => {
      const [ref, amount, issued, due] = l.split(',').map((s) => s.trim());
      return { ref, amount: Number(amount), issued, due };
    });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, today = dubaiDay()] =
    process.argv.slice(2);
  for (const inv of parse(fs.readFileSync(file, 'utf8'))) {
    const r = ageInvoice(inv, today);
    console.log(r.error ? `${r.ref}: ${r.error}` :
      `${r.ref} AED ${r.amount} ${r.late} days late: ${r.step}` +
      (r.vatReliefAsk ? ' (ask the tax adviser about bad debt relief)' : ''));
  }
}
