// A refused opening talk holds the matter in words: its row is filed on
// the order file in the common shape, whatever stopped it (LEDGER 5dp).
// The row is the talk's: its release reopens it, and the run that then
// closes the talk takes the row off.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeld, fileHeldIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { changeRows } from './held-rows.mjs';

/** `silent`: a seat gave no answer, so the order's clock asks again. */
export function openingRow(ctx, talk, matter, seat, why, silent = false) {
  const row = heldRow({ order: ctx.jobNumber, matter: talk?.id ?? matter,
    seat, why: `${matter} is held: ${why}`, at: new Date().toISOString(),
    ...(silent && { clock: true, open: true }) });
  // this row names the step: it takes the place of the talk door's own
  changeRows(ctx.file, ctx.jobNumber, row.matter, (r) => (r.why
    .startsWith(`Talk ${r.matter} is held: `) ? null : r));
  if (fs.existsSync(ctx.file)) fileHeld(ctx.file, row);
  else fileHeldIn(path.dirname(ctx.file), row);
}

/** Off the order file: the rows of the talks `ids`, now closed. */
export function openingRowsOff(ctx, ids) {
  for (const id of ids) {
    changeRows(ctx.file, ctx.jobNumber, id, () => null);
  }
}
