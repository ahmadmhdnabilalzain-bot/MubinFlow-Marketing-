// The pictures paid for one preview piece (a card or a concept), filed
// beside the run (LEDGER 4k): two paid makes a piece ever, whatever its
// words, and exactly one more per release, a person's own. Only a
// change the client declared on the order, one that changes what is drawn,
// is new work. A call that
// may have been sent is counted before it is made; one that was never
// sent is taken off. Accepted seat answers are kept beside it, so a run
// that dies buys nothing twice.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { keptAsk } from './bar-keep.mjs';
import { rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { jobDir } from './usage.mjs';
import { openCall } from './paid-job.mjs';
import { fileRecord } from './prompt-record.mjs';
import { claim, inProgress } from './paid-jobs.mjs';
import { keepJson, readKept } from './talks.mjs';
import { heldList } from './held-list.mjs';
import { keepBought, paidFile } from './needed-file.mjs';

export const TRIES = 2;

export const print = (...parts) => crypto.createHash('sha256')
  .update(JSON.stringify(parts, (_, v) => (v?.type === 'Buffer'
    ? crypto.createHash('sha256').update(Buffer.from(v.data)).digest('hex')
    : v))).digest('hex');

const fileOf = (dir, piece) => path.join(dir, `pictures-${piece}.json`);

/** { pictures: [{ drawn, era, file?, prompt, ... }], grants, declared,
 * base?, taken?, verdict?, kept? } */
export function paidOf(dir, piece) {
  const file = path.join(dir, `pictures-${piece}.json`);
  const kept = readKept(file, { pictures: [] });
  // a picture filed just before its run died is read back, not bought
  for (const p of kept.pictures) {
    if (!p.file && p.to && fs.existsSync(path.join(dir, p.to))) p.file = p.to;
    // released as gone: the same take is asked for once more
    const gone = p.file && path.join(dir, p.file);
    if (gone && !fs.existsSync(gone) && fs.existsSync(`${gone}.released`)) {
      delete p.file;
    }
  }
  return { grants: [], declared: [], ...kept, file, save() {
    const { save, file: at, ...rest } = this;
    keepJson(at, rest);
  } };
}

/** Every release of a person's own on a talk under `values`. */
function releasesIn(values, found = new Set()) {
  for (const v of values) {
    if (!v || typeof v !== 'object') continue;
    if (v.released && v.at) found.add(`${v.by} ${v.at}`);
    else releasesIn(Object.values(v), found);
  }
  return found;
}

// A preview's own count, on purpose (not make-count.mjs): a release buys one
// there even before any ruling, as for a silent reader.
/** The releases a person gave on the talks filed at `files`. */
export const releases = (files) => releasesIn(files.filter((f) =>
  fs.existsSync(f)).map((f) => readKept(f, null))).size;

const granted = (paid, talkFiles) => paid.grants.length
  + releases(talkFiles);

/** How many releases a person gave on the piece, by either row. */
export const given = (dir, piece, talkFiles) => readKept(fileOf(dir, piece),
  { grants: [] }).grants?.length + releases(talkFiles) || 0;

/** A change the client declared that was not on file starts new work: the
 * releases given before it were spent on the old. */
export function declare(paid, change, talkFiles) {
  if (!change || paid.declared.includes(change)) return;
  paid.declared.push(change);
  paid.base = granted(paid, talkFiles);
  delete paid.taken;
  paid.save();
}

/** Runs `run` while no other run works on the piece; else `busy(why)`,
 * with nothing read, written or bought. */
export async function alone(dir, piece, run, busy) {
  const held = claim(path.join(dir, 'locks'), `preview-${piece}`);
  if (held.busy) return busy(inProgress(`the preview of ${piece}`));
  try { return await run(); } finally { held.done(); }
}

/** The pictures on file that still fit what is drawn now. */
export const fitting = (paid, drawn) => paid.pictures
  .filter((p) => (p.drawn ?? drawn) === drawn);

/** The makes that count against the two. */
const counted = (paid, drawn) => paid.pictures.filter((p) => !p.handed
  && ((p.era ?? 0) === paid.declared.length
    || (p.drawn ?? drawn) === drawn));

/** A release whose one take is not yet bought. */
export const owed = (paid, talkFiles) => granted(paid, talkFiles)
  - (paid.base ?? 0) > (paid.taken ?? 0);

/** What the writer of a released take is told: the person's own words,
 * and after a refused prompt the refusal and which release this is. */
export function releaserSays(paid, talkFiles) {
  if (!owed(paid, talkFiles)) return [];
  const words = paid.grants.at(-1)?.words;
  return [...(paid.gate ? [`a person released one more try (release ${
    granted(paid, talkFiles)}) after this refusal: ${paid.gate.why
    .join('; ')}`] : []), ...words ? ['The person who released one more '
    + `picture says, in their own words: "${words}"`] : []];
}

/** `seat` for the writing of a piece. After a release every call is a
 * new asking: a kept answer of an earlier one, a refusal above all, never
 * stands for it. */
export function releasedSeat(seat, paid, talkFiles) {
  const release = granted(paid, talkFiles);
  return release ? Object.assign((q) => seat({ ...q, release }),
    { drop: seat.drop }) : seat;
}

/** A prompt the gate refused twice: the piece is not written again. A
 * release that asked for this writing is spent on it. */
export function refuseGate(paid, drawn, why, talkFiles) {
  if (owed(paid, talkFiles)) paid.taken = (paid.taken ?? 0) + 1;
  paid.gate = { drawn, why };
  paid.save();
}

/** The faults that still hold such a piece; a person's release has it
 * written once more. Nothing is spent here: the release is used up by
 * the take it buys, or by the writing refused again. */
export function gated(paid, drawn, talkFiles) {
  if (paid.gate?.drawn !== drawn) return undefined;
  return owed(paid, talkFiles) ? undefined : paid.gate.why;
}

export const mayBuy = (paid, drawn, talkFiles) => counted(paid, drawn)
  .length < TRIES || owed(paid, talkFiles);

/** A person's release of a spent piece: one more make. */
export function grant(file, words, by) {
  const kept = readKept(file, { pictures: [] });
  if (kept.passed || kept.kept) {
    console.log(`  ${file}: the piece already passed; nothing is bought`);
    return;
  }
  keepJson(file, { ...kept, grants: [...kept.grants ?? [],
    { words, by, at: new Date().toISOString() }] });
}

export const neverSent = (e) => /usage refused/.test(String(e?.message))
  || e?.state === 'unsent' || openCall(e);

/** A take counted and not yet in hand, which the paid door can still be
 * asked for: the run died, or the door holds it. */
export const pendingOf = (paid, drawn) => paid.pictures
  .find((p) => !p.file && !p.dead && p.to && (p.drawn ?? drawn) === drawn);

/** Counts a new take, or null where none may be bought. */
function counting(paid, a) {
  if (!mayBuy(paid, a.drawn, a.talks)) return null;
  const released = owed(paid, a.talks)
    && (a.forced || paid.gate?.drawn === a.drawn
      || counted(paid, a.drawn).length >= TRIES);
  // the take a refused prompt was written anew for lifts the refusal
  const gate = released && paid.gate?.drawn === a.drawn
    ? paid.gate : undefined;
  const entry = { drawn: a.drawn, era: paid.declared.length,
    prompt: a.prompt, model: 'picture seat', ...a.keep,
    ...(released ? { released } : {}), ...(gate ? { gate } : {}) };
  paid.pictures.push(entry);
  // named before it is bought, so that a later run finds it
  entry.to = a.name(paid.pictures.length);
  if (released) paid.taken = (paid.taken ?? 0) + 1;
  if (gate) delete paid.gate;
  paid.save();
  return entry;
}

/** The take was never sent: it is not counted. */
function uncount(paid, entry) {
  paid.pictures.splice(paid.pictures.indexOf(entry), 1);
  if (entry.released) paid.taken -= 1;
  if (entry.gate) paid.gate = entry.gate;
  paid.save();
}

/** Buys one more picture by `buy(entry)` and files it, or asks again for
 * the take still out; null where none may be. `a.forced`: it is the take
 * of a release. Every call that may have been sent counts, so a stop can
 * only leave fewer pictures, never more. `a.name(n)` is the picture's
 * file, `a.keep` what a later run needs to ask for it again. */
export async function bought(paid, a, buy) {
  const out = pendingOf(paid, a.drawn);
  const entry = out ?? counting(paid, a);
  if (!entry) return null;
  let img;
  try { img = await buy(entry); } catch (e) {
    if (neverSent(e) && !out) uncount(paid, entry);
    // a failure no door can be asked about again is a lost take
    else if (!e?.state && !neverSent(e)) {
      entry.dead = true;
      paid.save();
    }
    throw e;
  }
  // who made it, kept for the copy that is shown
  Object.assign(entry, { model: img.plan?.endpoint ?? 'picture seat',
    costUsd: img.costUsd });
  keepBought(path.join(path.dirname(paid.file), entry.to), img.png);
  entry.file = entry.to;
  paid.save();
  img.stored?.();
  return { ...img, entry };
}

export const REFUSED_TOO = 'the take a person released was refused too';
const LOST_TOO = 'the take a person released did not arrive';

/** What became of a released take that did not pass: refused, or one that
 * did not arrive. '' where there is none or it is not yet judged. */
export function releasedNote(paid) {
  const last = paid?.pictures.findLast((p) => p.released);
  if (!last) return '';
  if (!last.file) return LOST_TOO;
  // a card's `judged` is its reader's yes; a floor verdict has `verdict`
  const against = last.judged?.verdict;
  return last.faults?.length || (against && against.outcome !== 'pass')
    ? REFUSED_TOO : '';
}

/** The same, as a held talk's row adds it. */
export const refusedToo = (paid) => {
  const note = releasedNote(paid);
  return note ? ` (${note})` : '';
};

/** A filed take's bytes: deleted, it is held as bought. */
export const takeBytes = (dir, name) => paidFile(path.join(dir, name),
  undefined, { dir });

/** The refused picture and the prompt it was made from, for the maker. */
export function refusedWork(paid, entry) {
  return { files: [{ name: 'refused.png',
    bytes: takeBytes(path.dirname(paid.file), entry.file) }],
  text: 'The refused picture is attached (refused.png). It was made from '
    + `this prompt:\n<<<\n${entry.prompt}\n>>>` };
}

/** A filed picture's faults that no ruling lifts (none noted: all). */
export const heldOf = (p) => p.held ?? p.faults;

/** The judged picture to show: the fewest held faults, then the fewest. */
export const best = (pictures) => pictures.filter((p) => p.file && p.faults)
  .sort((a, b) => heldOf(a).length - heldOf(b).length
    || a.faults.length - b.faults.length)[0];

/** `ask`, each accepted answer filed under `dir` as it arrives and read
 * from there afterwards; `drop` takes away what was then refused. */
export function keptSeat(dir, ask, good = () => true) {
  return Object.assign((q) => keptAsk(dir(), ask,
    (r) => !!r.text?.trim() && good(r, q))(q),
  { drop: () => fs.rmSync(dir(), { recursive: true, force: true }) });
}

/** The job's people folder; with no job folder, the run's own. */
function rowsAt({ root, job, dir }) {
  const own = root && job ? jobDir(root, job) : null;
  return own ? path.join(own, 'people') : dir;
}

/** A held talk has its own row, which is then the piece's one row. */
export const noSpentRow = (a) => rowGoneIn(rowsAt(a), a.matter);

/** The written record of a take, filed again for the gate exactly as its
 * writer filed it, where its print still fits the words; a record missing
 * or unfit is left for the gate to refuse, as ever. */
export function refile(take) {
  if (take.record?.promptSha === crypto.createHash('sha256')
    .update(take.prompt).digest('hex')) fileRecord(take.record);
}

/** `ask()` about the picture at `file`, which is then as it was shown: what
 * is filed as made and passed is what the judge saw. */
export async function onShown(file, ask) {
  const bytes = fs.readFileSync(file);
  try { return await ask(bytes); } finally {
    if (!fs.readFileSync(file).equals(bytes)) writeAtomic(file, bytes);
  }
}

/** `row` filed once beside the piece's job, with what `more` adds. */
function fileRow(a, row, more) {
  const at = rowsAt(a);
  const file = path.join(at, 'held.json');
  const rows = heldList(file) ?? [];
  if (rows.some((r) => r.matter === row.matter)) return;
  fs.mkdirSync(at, { recursive: true });
  writeAtomic(file, `${JSON.stringify([...rows, { ...heldRow({
    order: a.job ?? 'preview', seat: 'account-manager',
    at: new Date().toISOString(), ...row }), ...more }], null, 1)}\n`);
}

/** The one row of a piece whose makes are spent and which did not pass;
 * the release of it grants one more (talk-release.mjs). */
export const spentRow = (a) => fileRow(a, { matter: a.matter, why: a.why },
  { makes: path.resolve(a.ledger) });

const gateMatter = (a) => `preview-gate:${a.job ?? 'preview'}/${a.piece}`;

/** True for the spend gate's no: nothing was sent and nothing is owed. */
export const gateSaidNo = (e) => /usage refused/.test(String(e?.message));

const doorTold = ({ root, job }, why) => !!(root && job) && openRows(
  path.join(jobDir(root, job), 'order.json'), job).some((r) =>
  r.matter.startsWith('paid:') && r.why.includes(why));

/** The gate's no on a piece: one open row, with its own reason and what
 * to do. It stays until the picture is made; the clock only looks. */
export function gateRow(a, e) {
  const why = String(e.message).replace(/^.*?usage refused: /, '')
    .replace(/\)?; nothing was sent\)?$/, '');
  // one cause, one row: the paid door may have filed this refusal already
  if (doorTold(a, why)) return;
  fileRow(a, { matter: gateMatter(a), why: `the preview of ${a.piece} waits: `
    + `the spend gate refused the picture (${why}). Raise the cap or lift `
    + 'the hold, then run the picture step again' },
  { gate: true, clock: true });
}

export const noGateRow = (a) => rowGoneIn(rowsAt(a), gateMatter(a));
