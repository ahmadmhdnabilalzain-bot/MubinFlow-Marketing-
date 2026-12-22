// The hand-edit stamp (LEDGER 4aj). The visual flow reads and writes its
// order file here, the one place it files outputs: each new record gets
// the fingerprint of its files; a file that differs when next read is
// recorded on the record as a hand edit, and such an output is not
// signed off. A document is fingerprinted by its body, so the status
// changes code makes to its envelope do not count.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

/** False once any file of the record was changed outside the flow. */
export const madeByAgent = (rec) => !rec?.handEdited?.length;

/** The same value with every object's fields in one fixed order: the
 * store files a document's fields in its own order (4yv). */
const inOrder = (v) => (Array.isArray(v) ? v.map(inOrder)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort()
    .map((k) => [k, inOrder(v[k])])) : v);

const bodyOf = (bytes, tidy) => {
  try {
    const { body } = JSON.parse(bytes.toString('utf8'));
    return body === undefined ? bytes : JSON.stringify(tidy(body));
  } catch { return bytes; }
};

const hash = (file, tidy) => createHash('sha256')
  .update(bodyOf(fs.readFileSync(file), tidy)).digest('hex');

const there = (file) => fs.existsSync(file) && fs.statSync(file).isFile();

const fingerprint = (file) => (there(file) ? `v2:${hash(file, inOrder)}`
  : 'missing');

/** Whether the file is as stamped; a stamp of the first kind, taken in
 * the fields' own order, is renewed once it is seen to hold. */
function holds(file, rec, k) {
  const was = rec.fingerprints[k];
  const now = fingerprint(file);
  if (was === now) return true;
  if (was.startsWith('v2:') || !there(file)
    || was !== hash(file, (v) => v)) return false;
  rec.fingerprints[k] = now;
  return true;
}

const recordsIn = (order) => (Array.isArray(order?.records)
  ? order.records.filter(Boolean) : []);

/** A record's file as kept: relative to the order file's folder. */
const keyOf = (dir, f) => path.relative(dir, path.resolve(f));

/** A sign-off or a review reads a file; it did not make it. */
const reads = (rec) => rec.kind === 'sign-off' || rec.kind === 'review';

/** Marks the latest maker of each file that does not match it now; a
 * file back at its stamped bytes (git restores it) is not one. What was
 * ever seen stays in `handEdits`. `remade` holds the files a record not
 * yet filed is about to claim. */
function markHandEdits(dir, order, remade = new Set()) {
  const latest = new Map();
  for (const rec of recordsIn(order)) {
    for (const k of Object.keys(rec.fingerprints ?? {})) {
      // a reader takes a file over only when nothing made it
      if (!reads(rec) || !latest.has(k)) latest.set(k, rec);
    }
  }
  for (const [k, rec] of latest) {
    if (remade.has(k)) continue;
    const same = holds(path.resolve(dir, k), rec, k);
    const marked = rec.handEdited?.includes(k) === true;
    if (same === marked) setMark(rec, k, !same);
  }
}

function setMark(rec, k, edited) {
  const rest = (rec.handEdited ?? []).filter((x) => x !== k);
  rec.handEdited = edited ? [...rest, k] : rest;
  if (!rec.handEdited.length) delete rec.handEdited;
  if (!edited) return;
  rec.handEdits = [...(rec.handEdits ?? []), k];
  console.log(`HAND EDIT ${rec.artifact}: ${k}`);
}

function refuseSignOff(order, rec) {
  if (rec.kind !== 'sign-off') return;
  const made = recordsIn(order).findLast((r) => r.kind === 'make'
    && r.artifact === rec.artifact);
  if (made && !madeByAgent(made)) {
    throw new Error(`${rec.artifact}: ${made.handEdited.join(', ')} is a `
      + 'hand edit, not made by the agent; the agent makes it again (4aj)');
  }
}

function stampNew(file, order) {
  const dir = path.dirname(path.resolve(file));
  const fresh = recordsIn(order).filter((r) => !r.fingerprints
    && Array.isArray(r.files));
  markHandEdits(dir, order,
    new Set(fresh.filter((r) => !reads(r))
      .flatMap((r) => r.files.map((f) => keyOf(dir, f)))));
  for (const r of fresh) {
    refuseSignOff(order, r);
    // a file not there now is not stamped: nothing to compare later
    r.fingerprints = Object.fromEntries(r.files
      .map((f) => [keyOf(dir, f), fingerprint(path.resolve(f))])
      .filter(([, print]) => print !== 'missing'));
  }
}

export function readOrderFile(file) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (recordsIn(order).length) {
    markHandEdits(path.dirname(path.resolve(file)), order);
  }
  return order;
}

export function writeOrderFile(file, order) {
  stampNew(file, order);
  fs.writeFileSync(file, `${JSON.stringify(order, null, 2)}\n`);
}
