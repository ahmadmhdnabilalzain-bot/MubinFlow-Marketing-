// What the concept preview keeps between runs: its paid pictures, the
// row of a concept with no make left, and the print a pass is kept under.
import fs from 'node:fs';
import path from 'node:path';
import { recordMade } from './picture-record.mjs';
import { mineOf, print, spentRow } from './paid-pictures.mjs';
import { ENDPOINT } from './preview-image.mjs';

/** The pictures of this concept as it is now, lost ones among them. */
export const mine = (k) => mineOf(k.paid, k.identity);

/** A filed picture as the round's own, with the record of who made it. */
export function shown(k, entry) {
  const png = path.join(k.dir, 'preview.png');
  fs.copyFileSync(path.join(k.dir, entry.file), png);
  recordMade(png, entry);
  return { png, prompt: entry.prompt, entry };
}

/** Where the row of a concept with its makes spent lies. */
export const spentAt = (c, i, k) => ({ job: i.job, dir: k.dir,
  root: i.jobsRoot ?? process.env.MF_JOBS_ROOT,
  matter: `preview-makes:${i.job}/preview-${c.id}` });

/** Held with no make left to buy: the Account Manager's one row. */
export function told(c, i, k, reasons) {
  if (!k.ruled && mine(k).length < k.limit()) return;
  spentRow({ ...spentAt(c, i, k), ledger: k.paid.file,
    why: `the preview of concept ${c.id} is held, no paid picture is left: ${
      reasons.join('; ')}` });
}

/** The row of a concept passed before, where nothing it was made from or
 * judged on has changed: no call, no cost. */
export function keptBefore(k, detail) {
  const kept = k.paid.kept;
  if (kept?.print !== k.print
    || !fs.existsSync(path.join(k.dir, kept.file))) return undefined;
  shown(k, mine(k).find((p) => p.file === kept.file));
  const row = { ...kept.row, costUsd: 0 };
  detail.set(row, { calls: k.calls });
  return row;
}

/** What a picture is made from (`identity`: its paid makes count under
 * it) and, with that, all it is judged on (`print`). */
export function printsOf(c, i, k, guides) {
  const identity = print(i.order.orderId, c, ENDPOINT, i.model, k.fix,
    k.labels, k.refs);
  // each run's own record is listed there, and is nothing it judges
  const shared = i.shared.replace(/^Held by the order so far: .*$/m, '');
  return { identity, print: print(identity, i.system, shared, i.context,
    i.pf, i.suite, i.limit, i.sector, i.judge, i.order.judgeBy,
    guides) };
}
