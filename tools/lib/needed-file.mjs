// A file a step must read to judge: cut, emptied, unreadable or gone, it
// is said aloud and the step is held with one row to the Account Manager.
// It never reads as "nothing there".
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeld, fileHeldIn, rowGone, rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { parseJson } from './own-record.mjs';
import { JOB_NUMBER } from './job-number.mjs';

const MATTER = 'unreadable-files';

// found when asked, never at load: the app bundles this file
const root = () => path.resolve(
  path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Where a file the order names lies: the one place its readers open it,
 * from the repository's root, where the flow runs and names it. Nowhere
 * else is looked, so no other file of the same name ever stands in. */
export const atRoot = (file) => path.resolve(root(), file);

/** Why `file` cannot be read, or null. A `.json` must also parse. */
export function unreadOf(what, file) {
  try {
    // a flow files a paper under its folder: a bare name is nobody's
    if (!path.isAbsolute(file) && path.dirname(file) === '.') {
      throw new Error('it names no folder');
    }
    const text = fs.readFileSync(atRoot(file), 'utf8');
    if (!text.trim()) throw new Error('it is empty');
    if (file.endsWith('.json')) parseJson(text);
    return null;
  } catch (e) {
    return `unreadable: the ${what} ${file} cannot be read (${e.message})`;
  }
}

/** The filed record of `artifact` the steps read: the first with a file. */
export const filedFile = (order, artifact) => (order?.records ?? [])
  .find((r) => r.artifact === artifact && r.files?.[0])?.files[0];

/** The order's papers, each `[what, file]`: the one question of everyone
 * who decides on them (the owner's sign, the delivery gate, the card and
 * every make). */
export const neededFiles = (order) => [
  ['signed website sheet', filedFile(order, 'website-brief')],
  ['intake', order?.intake?.file],
  ['client brief', filedFile(order, 'client-brief')],
  ['product features', order?.productFeatures?.file],
  ['business read', order?.businessRead?.file],
  ['concept preview record', (order?.records ?? [])
    .findLast((r) => r.artifact === 'concept-preview')?.files?.[0]],
].filter(([, f]) => f);

/** The product features the order stores: `{ features, unread }`. */
export function featuresOf(order) {
  const file = order?.productFeatures?.file;
  if (!file) return { features: {}, unread: [] };
  const why = unreadOf('product features', file);
  if (why) return { features: {}, unread: [why] };
  const got = parseJson(fs.readFileSync(atRoot(file), 'utf8'));
  return { features: got.features ?? {}, unread: [] };
}

/** Why a paper the order names cannot be read; [] where all can. */
export const unreadFaults = (order) => neededFiles(order)
  .map(([what, f]) => unreadOf(what, f)).filter(Boolean);

const rowsOn = (file, matter) => (parseJson(fs.readFileSync(file, 'utf8'))
  .approvals ?? []).filter((r) => r.kind === 'held' && r.matter === matter);

/** One row on the order naming all of `faults`, renewed where they
 * changed; none left, the row goes. A run with no order file or no job
 * number only says it. */
export function holdFor(orderFile, job, faults, matter = MATTER,
  more = {}) {
  if (!fs.existsSync(orderFile)) return faults;
  const had = rowsOn(orderFile, matter);
  if (faults.length === 0) {
    if (had.length) rowGone(orderFile, matter);
    return faults;
  }
  const row = job && heldRow({ order: job, matter,
    seat: 'account-manager', why: faults.join('; '), at: '', ...more });
  if (!row || had.some((r) => r.why === row.why)) return faults;
  if (had.length) rowGone(orderFile, matter);
  // the clock starts the step again; the row stays until all of them read
  fileHeld(orderFile, { order: job, matter, clock: true, open: true,
    seat: 'account-manager', why: faults.join('; '), ...more });
  return faults;
}

/** Why the order filed at `orderFile` may not be paid for: a paper of it
 * cannot be read, said on its one row. */
export function papersUnread(orderFile, job) {
  let order;
  try {
    order = parseJson(fs.readFileSync(orderFile, 'utf8'));
  } catch {
    // no order here, or one its own readers refuse
    return [];
  }
  return holdFor(orderFile, job, unreadFaults(order));
}

/** The kept result at `file` (a paid one), null where none was kept. One
 * that is there and cannot be read is thrown: it is never bought again. */
export function keptBytes(file, what) {
  try {
    const bytes = fs.readFileSync(file);
    if (!bytes.length) throw new Error('it is empty');
    return bytes;
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw new Error(`unreadable: the ${what} ${file} cannot be read (${
      e.message})`);
  }
}

/** holdFor() for the job folder `dir`, which may hold no order: its row
 * then lies on the folder's own list. */
export function holdIn(dir, job, faults, matter, more = {}) {
  const order = path.join(dir, 'order.json');
  if (fs.existsSync(order)) {
    return holdFor(order, job, faults, matter, more);
  }
  rowGoneIn(dir, matter);
  if (faults.length) {
    fileHeldIn(dir, { order: job, matter, seat: 'account-manager',
      clock: true, open: true, why: faults.join('; '), ...more });
  }
  return faults;
}

/** keptBytes() for work that must wait for a person: the fault says so
 * and is never repaired by asking a seat again. */
export function keptOrWait(file, what) {
  try {
    return keptBytes(file, what);
  } catch (e) {
    throw Object.assign(new Error(`${e.message}: put it back; the film `
      + 'waits until then'), { unprepared: true });
  }
}

/** The one look at a kept paid result before anything is bought: only a
 * file that is not there is absent (null). Any other fault is thrown, with
 * one row on `at` ({ order } file or job { dir }) until the file reads. */
export function keptPaid(file, what, at, read = (bytes) => bytes,
  paid = false) {
  try {
    const bytes = keptBytes(file, what);
    if (bytes === null) return null;
    const got = read(bytes);
    // only a good read of this very file takes its row away
    keptRow(at, file, []);
    return got;
  } catch (e) {
    const said = e.message.startsWith('unreadable: ') ? e.message
      : `unreadable: the ${what} ${file} cannot be read (${e.message})`;
    // a cut paid file may be released to be bought once more
    const gone = paid && e.message === 'it is not whole' ? [file] : undefined;
    keptRow(at, file, [`${said}: ${gone
      ? 'put it back, or releasing this row buys it once more'
      : 'put it back or mend it; nothing is bought until then'}`],
    gone && { gone });
    throw Object.assign(new Error(said, { cause: e }),
      { unreadable: true, unprepared: true, ...(gone && { gone }) });
  }
}

/** keptPaid() for a record kept as JSON. */
export const keptJson = (file, what, at) => keptPaid(file, what, at,
  (bytes) => {
    const got = parseJson(bytes.toString('utf8'));
    // null is what "not there" answers: a file holding it is not absent
    if (got === null) throw new Error('it holds nothing');
    return got;
  });

/** The order a kept file belongs to: the one named, else the nearest
 * above its folder, else the job folder itself. Null where neither says a
 * number: the fault is then only thrown, to the caller's own row. */
function orderOf({ order, dir, job }) {
  if (job) return { dir: path.resolve(dir), job };
  let from = order ? path.dirname(order) : path.resolve(dir);
  for (let n = 0; n < 6; n += 1, from = path.dirname(from)) {
    const file = order ?? path.join(from, 'order.json');
    try {
      const o = parseJson(fs.readFileSync(file, 'utf8'));
      const job = o.jobNumber ?? o.orderId;
      if (job) return { file, job };
    } catch { /* none here that reads */ }
    if (order) return null;
  }
  return jobAbove(dir);
}

/** A job folder that holds no order says its number by its own name
 * (usage.jobDir's two forms); no other folder's name is read. */
function jobAbove(dir) {
  let at = path.resolve(dir);
  for (let n = 0; n < 6; n += 1, at = path.dirname(at)) {
    const name = path.basename(at);
    const client = new RegExp(`^(${JOB_NUMBER})(-|$)`).exec(name)?.[1];
    if (client) return { dir: at, job: client };
    if (path.basename(path.dirname(at)) === 'internal'
      && /^INT-[\w-]+$/.test(name)) return { dir: at, job: name };
  }
  return null;
}

function keptRow(at, file, faults, more) {
  if (!at) return;
  const found = orderOf(at);
  if (!found) return;
  try {
    // the path below the order: two files of one name keep two rows
    const home = found.file ? path.dirname(found.file) : found.dir;
    const matter = `kept:${path.relative(home, path.resolve(file))}`;
    if (found.file) holdFor(found.file, found.job, faults, matter, more);
    else holdIn(found.dir, found.job, faults, matter, more);
  } catch {
    // a folder nobody may write in takes no row: the fault is still thrown
  }
}

/** What a paid file's bytes were, kept in its record: a cut one is told. */
export const paidPrint = (bytes) => createHash('sha256').update(bytes)
  .digest('hex');

/** The paid file at `bin`, whole. Its record says it was bought, so gone
 * or cut it is never bought again by itself: one row, and the release of
 * that row buys it once more (talk-release.mjs). */
export function paidFile(bin, sha, at, what = 'paid file',
  whole = () => true) {
  const bytes = keptPaid(bin, what, at, (got) => {
    if ((sha && paidPrint(got) !== sha) || !whole(got)) {
      throw new Error('it is not whole');
    }
    return got;
  }, true);
  if (bytes !== null) return bytes;
  const said = `unreadable: the paid file ${bin} cannot be read (it is gone)`;
  // the row names the file in a field: a path may hold any character
  keptRow(at, bin, [`${said}: releasing this row buys it once more`],
    { gone: [bin] });
  throw Object.assign(new Error(said),
    { unreadable: true, unprepared: true, gone: [bin] });
}

/** The ONE "bought before?" look for a file that is itself what was
 * bought: its bytes, or null where it was never bought. keepBought() notes
 * the buy beside it: noted and gone or not whole, it is held, never null. */
export function boughtBytes(file, what, at, whole = () => true) {
  const sha = keptPaid(`${file}.bought`, 'record of the buy', at);
  if (sha) return paidFile(file, sha.toString('utf8'), at, what, whole);
  return keptPaid(file, what, at, (got) => {
    if (!whole(got)) throw new Error('it is not whole');
    return got;
  }, true);
}

export function keepBought(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, bytes);
  writeAtomic(`${file}.bought`, paidPrint(Buffer.from(bytes)));
  // bought: the release that allowed it is used up
  fs.rmSync(`${file}.released`, { force: true });
}

/** A person released a row: each paid file it names as gone may be bought
 * once, its record set aside as released. */
export function releasePaid(gone = []) {
  for (const bin of gone) {
    // a cut one is set aside, never thrown away
    if (fs.existsSync(bin)) fs.renameSync(bin, `${bin}.cut`);
    if (fs.existsSync(`${bin}.bought`)) {
      fs.renameSync(`${bin}.bought`, `${bin}.released`);
      continue;
    }
    // a saved job file lies in paid/, its record one folder up
    const record = bin.endsWith('.bin') ? bin.replace(/\.bin$/, '.json')
      : path.join(path.dirname(path.dirname(bin)),
        `${path.basename(bin).replace(/-\d+$/, '')}.json`);
    if (fs.existsSync(record)) fs.renameSync(record, `${record}.released`);
  }
}
