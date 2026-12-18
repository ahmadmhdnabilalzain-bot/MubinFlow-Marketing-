// The business read and the client brief it was made on (am-22): the
// read records the version of the signed client brief it read, and the
// concept make refuses before any paid call when that version is older
// than the signed brief's, or when the read records none. Pure but for
// the intake file it reads.
import fs from 'node:fs';
import path from 'node:path';

/** The version of the order's signed client brief (its signed intake);
 * undefined for an order with no signed intake (a stand-in brief). */
export function signedBriefVersion(order) {
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return undefined;
  try {
    const v = JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
      'utf8')).version;
    return Number.isInteger(v) ? v : undefined;
  } catch { return undefined; }
}

/** Why the business read is stale against the signed brief; [] when it
 * was made on the signed version (or the order has no signed brief). */
export function staleReadProblems(order, file = '<order>') {
  const now = signedBriefVersion(order);
  const read = order?.businessRead;
  if (now === undefined || !read?.file) return [];
  const had = read.briefVersion;
  if (Number.isInteger(had) && had >= now) return [];
  const was = Number.isInteger(had) ? `client brief v${had}`
    : 'no recorded client brief version';
  return [`make-read-stale: the business read was made on ${was}; the `
    + `signed client brief is v${now}; make the read again before any `
    + `paid call: node tools/visual-flow.mjs make ${file} business-read `
    + '--job-number <job>'];
}
