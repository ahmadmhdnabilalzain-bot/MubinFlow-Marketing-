// The pictures paid for one preview piece (a card or a concept), filed
// beside the run (LEDGER 4k): two paid makes ever, and one more only per
// express release of a person, over every pass and restart. A call that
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
import { openCall } from './paid-job.mjs';
import { readingOf } from './talk-seats.mjs';
import { keepable, keepJson, readKept } from './talks.mjs';

export const TRIES = 2;

export const print = (...parts) => crypto.createHash('sha256')
  .update(JSON.stringify(parts, (_, v) => (v?.type === 'Buffer'
    ? crypto.createHash('sha256').update(Buffer.from(v.data)).digest('hex')
    : v))).digest('hex');

const fileOf = (dir, piece) => path.join(dir, `pictures-${piece}.json`);

/** { pictures: [{ identity, file?, prompt, ... }], grants, verdict?,
 * ready?, kept? } */
export function paidOf(dir, piece) {
  const file = fileOf(dir, piece);
  const kept = readKept(file, { pictures: [] });
  return { grants: [], ...kept, file, save() {
    const { save, file: at, ...rest } = this;
    keepJson(at, rest);
  } };
}

/** The pictures paid for the piece as it is now (`identity`). */
export const mineOf = (paid, identity) => paid.pictures
  .filter((p) => (p.identity ?? identity) === identity);

/** Every express release filed on a talk under `values`. */
function releasesIn(values, found = new Set()) {
  for (const v of values) {
    if (!v || typeof v !== 'object') continue;
    if (v.released && v.at) found.add(`${v.by} ${v.at}`);
    else releasesIn(Object.values(v), found);
  }
  return found;
}

/** The releases a person gave on the talks filed at `files`. */
export const releases = (files) => releasesIn(files.filter((f) =>
  fs.existsSync(f)).map((f) => readKept(f, null))).size;

/** How many makes the piece may have. */
export const allowed = (paid, talkFiles) => TRIES + paid.grants.length
  + releases(talkFiles);

/** A person's release of a spent piece: one more make. */
export function grant(file, words, by) {
  const kept = readKept(file, { pictures: [] });
  keepJson(file, { ...kept, grants: [...kept.grants ?? [],
    { words, by, at: new Date().toISOString() }] });
}

const neverSent = (e) => /usage refused/.test(String(e?.message))
  || openCall(e);

/** Buys one more picture by `buy()` and files it; null once `limit` are
 * bought. Every call that may have been sent counts, so a stop can only
 * leave fewer pictures, never more. `name(n)` is the picture's file. */
export async function bought(paid, a, buy) {
  const mine = mineOf(paid, a.identity);
  if (mine.length >= a.limit) return null;
  const entry = { identity: a.identity, prompt: a.prompt };
  paid.pictures.push(entry);
  delete paid.ready;
  paid.save();
  let img;
  try { img = await buy(); } catch (e) {
    if (neverSent(e)) {
      paid.pictures.splice(paid.pictures.indexOf(entry), 1);
      paid.save();
    }
    throw e;
  }
  // who made it, kept for the copy that is shown
  Object.assign(entry, { model: img.plan?.endpoint ?? 'picture seat',
    costUsd: img.costUsd });
  const file = a.name(paid.pictures.length);
  writeAtomic(path.join(path.dirname(paid.file), file), img.png);
  entry.file = file;
  paid.save();
  return { ...img, entry };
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

/** A talk seat's answer that may be kept: one the talk can take. */
export function takable(r, q) {
  if (!keepable(q.task, r.text)) return false;
  try { readingOf(q.task)?.(r.text); } catch { return false; }
  return true;
}

const rowsAt = ({ root, job, dir }) => (root && job
  ? path.join(root, job, 'people') : dir);

/** A held talk has its own row, which is then the piece's one row. */
export const noSpentRow = (a) => rowGoneIn(rowsAt(a), a.matter);

/** The one row of a piece whose makes are spent and which did not pass,
 * filed once; the release of it grants one more (talk-release.mjs). */
export function spentRow(a) {
  const { job, matter, why, ledger } = a;
  const at = rowsAt(a);
  const file = path.join(at, 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (rows.some((r) => r.matter === matter)) return;
  const row = heldRow({ order: job ?? 'preview', matter,
    seat: 'account-manager', why, at: new Date().toISOString() });
  fs.mkdirSync(at, { recursive: true });
  writeAtomic(file, `${JSON.stringify([...rows,
    { ...row, makes: path.resolve(ledger) }], null, 1)}\n`);
}
