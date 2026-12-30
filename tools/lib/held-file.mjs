// Files, once a hold (held-join.mjs), that work is held, so the Account Manager
// is told: on the order's approval road, or in held.json of a job folder
// with no order (the rows are lib/held-row.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { heldList, writeList } from './held-list.mjs';
import { afterRoad, joinRows, sameHold } from './held-join.mjs';
import { heldRow } from './held-row.mjs';

const rowOf = (row) => heldRow({ ...row, at: new Date().toISOString() });

/** `rows` with `row` in them, joined into the row of the same hold where
 * there is one; null where that changes nothing. */
function added(rows, row) {
  const at = rows.findIndex((r) => sameHold(r, rowOf(row)));
  if (at < 0) return [...rows, rowOf(row)];
  const joined = joinRows(rows[at], rowOf(row));
  if (JSON.stringify(joined) === JSON.stringify(rows[at])) return null;
  return rows.with(at, joined);
}

/** `row` added to an order held in memory, whose caller writes it. */
export function rowOn(order, row) {
  const rows = added(order.approvals ?? [], row);
  if (rows) order.approvals = rows;
}

/** A row is of `matter`: the matter itself, a later talk on it
 * (`<matter>#2`), or anything under a matter that ends in ':' or '/'. */
const isOn = (r, matter) => r.matter === matter
  || String(r.matter).startsWith(/[:/]$/.test(matter) ? matter
    : `${matter}#`);

/** A road takes back its holds `over` names (never a talk's, held-join);
 * true where something changed. */
function offRows(order, over) {
  const rows = order.approvals ?? [];
  let changed = false;
  const left = rows.flatMap((r) => {
    if (r.kind !== 'held' || !over(r)) return [r];
    const kept = afterRoad(r);
    changed ||= kept !== r;
    return kept ?? [];
  });
  if (!changed) return false;
  order.approvals = left;
  return true;
}

const onAny = (matters) => (r) => matters.some((m) => isOn(r, m));

/** Takes away the rows on `matters`; true where there was one. */
export const rowsOff = (order, matters) => offRows(order, onAny(matters));

/** `row`: { order (job number), matter, seat, why }. */
export function fileHeld(file, row) {
  withFile(file, () => fileRow(file, row));
}

function fileRow(file, row) {
  const order = readOrderFile(file);
  const named = { ...row, order: row.order ?? order.jobNumber
    ?? order.orderId };
  const rows = added(order.approvals ?? [], named);
  if (rows) writeOrderFile(file, { ...order, approvals: rows });
}

/** The same for the job folder `dir`, which may hold no order. */
export function fileHeldIn(dir, row) {
  const order = path.join(dir, 'order.json');
  if (fs.existsSync(order)) return fileHeld(order, row);
  const file = path.join(dir, 'held.json');
  fs.mkdirSync(dir, { recursive: true });
  withFile(file, () => {
    // the filer's job names a broken list's row: none is guessed
    const rows = added(heldList(file, row.order) ?? [], row);
    if (rows) writeList(file, rows);
  });
}

function dropFrom(file, over) {
  if (!file || !fs.existsSync(file)) return;
  withFile(file, () => {
    const order = readOrderFile(file);
    if (offRows(order, over)) writeOrderFile(file, order);
  });
}

/** `where`: an order file, or a job folder (its order and held.json). */
function drop(where, over) {
  if (!where) return;
  if (where.endsWith('.json')) return dropFrom(where, over);
  dropFrom(path.join(where, 'order.json'), over);
  const file = path.join(where, 'held.json');
  if (!fs.existsSync(file)) return;
  withFile(file, () => {
    const kept = { approvals: heldList(file) };
    if (kept.approvals && offRows(kept, over)) writeList(file, kept.approvals);
  });
}

/** `matter` closed well: its rows leave the order file, and the copy
 * `held` a caller keeps in memory and writes later. */
export function rowGone(file, matter, held) {
  if (held) rowsOff(held, [matter]);
  drop(file, onAny([matter]));
}

/** The same for the job folder `dir`. */
export const rowGoneIn = (dir, matter) => drop(dir, onAny([matter]));

/** Rows that name what they are of, not only the words held: `piece` the
 * document or piece, `places` where in it. Those `over` picks by place
 * leave, but never the row on the matter `keep`. */
export function placeGone(where, piece, over, keep) {
  drop(where, (r) => r.piece === piece && r.matter !== keep
    && r.places.some(over));
}
