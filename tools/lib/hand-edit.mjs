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

const bodyOf = (bytes) => {
  try {
    const { body } = JSON.parse(bytes.toString('utf8'));
    return body === undefined ? bytes : JSON.stringify(body);
  } catch { return bytes; }
};

function fingerprint(file) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return 'missing';
  return createHash('sha256').update(bodyOf(fs.readFileSync(file)))
    .digest('hex');
}

const recordsIn = (order) => (Array.isArray(order?.records)
  ? order.records.filter(Boolean) : []);

/** A record's file as kept: relative to the order file's folder. */
const keyOf = (dir, f) => path.relative(dir, path.resolve(f));

/** A sign-off or a review reads a file; it did not make it. */
const reads = (rec) => rec.kind === 'sign-off' || rec.kind === 'review';

/** Marks the latest maker of each file that no longer matches it;
 * `remade` holds the files a record not yet filed is about to claim. */
function markHandEdits(dir, order, remade = new Set()) {
  const latest = new Map();
  for (const rec of recordsIn(order)) {
    for (const k of Object.keys(rec.fingerprints ?? {})) {
      // a reader takes a file over only when nothing made it
      if (!reads(rec) || !latest.has(k)) latest.set(k, rec);
    }
  }
  for (const [k, rec] of latest) {
    if (remade.has(k) || rec.handEdited?.includes(k)
      || fingerprint(path.resolve(dir, k)) === rec.fingerprints[k]) continue;
    rec.handEdited = [...(rec.handEdited ?? []), k];
    console.log(`HAND EDIT ${rec.artifact}: ${k}`);
  }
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
    r.fingerprints = Object.fromEntries(r.files.map((f) =>
      [keyOf(dir, f), fingerprint(path.resolve(f))]));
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
