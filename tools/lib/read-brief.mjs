// The business read and the client brief it was made on (am-22): the
// read records the version of the signed client brief it read, and the
// concept make refuses before any paid call when that version is older
// than the signed brief's, or when the read records none. A read made
// before am-22 records none: it is then judged by evidence (am-24), the
// time its sign-off was logged against the time the intake was signed.
// Pure but for the intake file and the order's store it reads.
import fs from 'node:fs';
import path from 'node:path';
import { quoted } from './hand-in.mjs';
import { mustRead } from './named-intake.mjs';

/** The version of the order's signed client brief (its signed intake);
 * undefined for an order with no signed intake (a stand-in brief). */
export function signedBriefVersion(order) {
  mustRead(order);
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return undefined;
  try {
    const v = JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
      'utf8')).version;
    return Number.isInteger(v) ? v : undefined;
  } catch (e) {
    mustRead(order, e);
    return undefined;
  }
}

/** When the signed intake was signed (ms), or undefined. */
function intakeSignedAt(order) {
  try {
    const t = Date.parse(JSON.parse(fs.readFileSync(
      path.resolve(order.intake.file), 'utf8')).signedAt);
    return Number.isNaN(t) ? undefined : t;
  } catch (e) {
    mustRead(order, e);
    return undefined;
  }
}

/** The lines of the order's store journal for its client (the job's
 * history is kept there, `job-history` records); [] when unreadable. */
function journalOps(order, file) {
  try {
    const dir = path.join(`${path.resolve(file)}.store`, 'store');
    return partsOf(dir, order.client).flatMap((f) =>
      fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)
        .flatMap((l) => JSON.parse(l).ops ?? []));
  } catch { return []; }
}

/** A client's journal is in parts (host-file/src/parts.ts): the first
 * is `<client>.jsonl`, the next `<client>.0002.jsonl`, in order. */
function partsOf(dir, client) {
  const later = fs.readdirSync(dir).filter((f) =>
    f.startsWith(`${client}.`) && /^\.\d{4,}\.jsonl$/
      .test(f.slice(client.length))).sort();
  return [`${client}.jsonl`, ...later].map((f) => path.join(dir, f));
}

/** When the business read was last signed (ms), from the `sign-off`
 * event `makeRead` logs in the job history; undefined when none. */
export function readSignedAt(order, file) {
  const times = journalOps(order, file).filter((o) => o.op === 'create'
    && o.args?.[0] === 'job-history' && o.args[1]?.kind === 'sign-off'
    && o.args[1].step === 'business-read')
    .map((o) => Date.parse(o.args[1].at)).filter((t) => !Number.isNaN(t));
  return times.length > 0 ? Math.max(...times) : undefined;
}

/** True when a read with no recorded brief version was signed after
 * the intake was signed (am-24): the evidence says it read it. */
function signedAfterIntake(order, file) {
  const read = readSignedAt(order, file);
  const intake = intakeSignedAt(order);
  return read !== undefined && intake !== undefined && read > intake;
}

/** Why the business read is stale against the signed brief; [] when it
 * was made on the signed version (or the order has no signed brief). */
export function staleReadProblems(order, file = '<order>') {
  const now = signedBriefVersion(order);
  const read = order?.businessRead;
  if (now === undefined || !read?.file) return [];
  const had = read.briefVersion;
  if (Number.isInteger(had) && had >= now) return [];
  if (!Number.isInteger(had) && signedAfterIntake(order, file)) return [];
  const was = Number.isInteger(had) ? `client brief v${had}`
    : 'no recorded client brief version';
  const name = file === '<order>' ? file : quoted(file);
  return [`make-read-stale: the business read was made on ${was}; the `
    + `signed client brief is v${now}; make the read again before any `
    + `paid call: node tools/visual-flow.mjs make ${name} business-read `
    + '--job-number <job>'];
}
