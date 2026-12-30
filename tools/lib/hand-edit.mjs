// The hand-edit stamp (LEDGER 4aj). The visual flow reads and writes its
// order file here, the one place it files outputs: each new maker's
// record gets the fingerprint of its files. A file that differs when
// next read is recorded on that record as a hand edit, and such an
// output is not signed off. A document is fingerprinted by its body, so
// the status changes code makes to its envelope do not count.
import { withFile } from './file-lock.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { keepOrderFile } from './order-profile.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { homed } from './talk-home.mjs';
import { reconcile, remember, wasRead } from './order-rows.mjs';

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

/** A record's file as kept: from the order file's folder when inside
 * it, else from the working folder, as the flow itself reads it, so an
 * order copied elsewhere still finds the documents it left behind. */
const keyOf = (dir, f) => {
  const inside = path.relative(dir, path.resolve(f));
  return inside.startsWith('..')
    ? path.relative(process.cwd(), path.resolve(f)) : inside;
};
const fileOf = (dir, k) => {
  const own = path.resolve(dir, k);
  return fs.existsSync(own) ? own : path.resolve(k);
};

const isMake = (rec) => rec.kind === 'make';

/** For each file, the latest maker's record that lists it. Only that one
 * is stamped and marked: a review's record files no new bytes, so it
 * neither takes the mark off the output nor stamps an edit as made. */
function makers(order) {
  const out = new Map();
  for (const rec of recordsIn(order).filter(isMake)) {
    for (const k of Object.keys(rec.fingerprints ?? {})) out.set(k, rec);
  }
  return out;
}

/** Marks the maker of each file that does not match its stamp now; a
 * file back at its stamped bytes (git restores it) is not one. What was
 * ever seen stays in `handEdits`. `remade` holds the files a maker's
 * record not yet filed is about to claim. */
function markHandEdits(dir, order, remade = new Set()) {
  for (const [k, rec] of makers(order)) {
    if (remade.has(k)) continue;
    const same = holds(fileOf(dir, k), rec, k);
    if (same === (rec.handEdited?.includes(k) === true)) {
      setMark(rec, k, !same);
    }
  }
}

function setMark(rec, k, edited) {
  const rest = (rec.handEdited ?? []).filter((x) => x !== k);
  rec.handEdited = edited ? [...rest, k] : rest;
  if (!rec.handEdited.length) delete rec.handEdited;
  if (!edited) return;
  rec.handEdits = [...(rec.handEdits ?? []), k];
  // a warning: a command's own answer is all that goes to its output
  console.warn(`HAND EDIT ${rec.artifact}: ${k}`);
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
  markHandEdits(dir, order, new Set(fresh.filter(isMake)
    .flatMap((r) => r.files.map((f) => keyOf(dir, f)))));
  for (const r of fresh) {
    refuseSignOff(order, r);
    // an empty stamp: seen once, so an old sign-off is never judged again
    if (!isMake(r)) { r.fingerprints = {}; continue; }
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
  return homed(remember(order), file);
}

const onDisk = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return undefined; // no file yet, or one that holds nothing to keep
  }
};

/** A flow step that writes a filed document again files no new record
 * (the owner's answers on the preview): the maker's record takes the new
 * bytes. A mark already there stays. */
export function refiled(file, order, doc) {
  const k = keyOf(path.dirname(path.resolve(file)), doc);
  const rec = makers(order).get(k);
  if (rec && !rec.handEdited?.includes(k)) {
    rec.fingerprints[k] = fingerprint(path.resolve(doc));
  }
}

export function writeOrderFile(file, order) {
  // the one lock of every writer of the order (LEDGER 5dp), taken here so
  // that no caller can forget it
  withFile(file, () => {
    // what others filed since this order was read is not written over
    const disk = onDisk(file);
    if (disk && !wasRead(order)) {
      throw new Error(`${file}: an order not read from it (readOrderFile) `
        + 'is not written over it');
    }
    if (disk) reconcile(order, disk);
    stampNew(file, order);
    // 4zq: what the client said is on their profile in the same step
    const kept = keepOrderFile(file, order);
    writeAtomic(file, `${JSON.stringify(kept, null, 2)}\n`);
    remember(order);
    homed(order, file);
  });
  homed(order, file);
}
