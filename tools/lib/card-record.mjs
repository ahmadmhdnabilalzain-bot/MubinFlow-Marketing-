// Where the card path files what it made (LEDGER 4lc): the documents
// beside the order, and the record and signature on the order file,
// written whole. Shared by every card step.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { uae } from './make-util.mjs';
import { homedOrder } from './paper.mjs';

export const docsDir = (file) => path.join(path.dirname(
  path.resolve(file)), 'docs');
export const readOrder = (file) => homedOrder(
  JSON.parse(fs.readFileSync(file, 'utf8')), file);

/** One document of the order, written whole; its path from here. */
export function fileDoc(file, name, value) {
  const out = path.join(docsDir(file), `${name}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  writeAtomic(out, `${JSON.stringify(value, null, 2)}\n`);
  return path.relative(process.cwd(), out);
}

/** Puts a finished step on the order: its record, its signature and any
 * further fields. The order is read again first, so what others wrote
 * meanwhile (a payment, a pick) is kept. */
export function fileStep(file, step, m, more = {}) {
  const order = readOrder(file);
  const now = uae(Date.now());
  const record = { artifact: step, role: m.role, kind: 'make',
    model: m.model ?? 'code', round: 1, files: m.files, findings: 0,
    points: [], talks: m.talks ?? [], returns: 0, decidedBy: null, done: true,
    started: m.started ?? now, finished: now, costUsd: m.costUsd ?? 0,
    ...(m.design ? { design: m.design } : {}),
    orderFileVersion: order.orderVersion ?? 1 };
  writeAtomic(file, `${JSON.stringify({ ...order, ...more,
    records: [...(order.records ?? []), record],
    signed: [...new Set([...(order.signed ?? []), step])] }, null, 2)}\n`);
}
