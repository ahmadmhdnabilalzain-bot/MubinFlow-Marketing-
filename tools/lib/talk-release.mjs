// The answer to the alarm of a tool's held row: the talk the row names is
// reopened with the releaser's words, where it is filed, and the row is
// taken away. A floor piece goes by its verdict file (talk-reopen.mjs),
// which asks its maker; one still held keeps its row under a new time.
import fs from 'node:fs';
import path from 'node:path';
import { reopenAny } from '../talk-reopen.mjs';
import { changeRows, heldDirs, openRows } from './held-rows.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { held, reopen } from './talk-ruling.mjs';
import { keepJson, readKept } from './talks.mjs';

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns)
  && typeof v.state === 'string';

/** A ruling against, not yet met: what its release says is for the maker,
 * confirmed or not. */
const againstOwed = (t) => t.ruler !== undefined && t.stands === false
  && !t.acted;

/** A release's words on a ruling against that is not held: filed for the
 * maker, whose next try they go with; its tries are counted anew. */
const noteRelease = (t, text, by) => ({ ...t, turns: [...t.turns,
  { by, kind: 'event', text, at: new Date().toISOString(),
    released: true }] });

/** `value` with each held talk `wanted` in it reopened; ids to `done`. */
function released(value, how, done) {
  if (!value || typeof value !== 'object') return value;
  if (isTalk(value)) {
    const said = held(value) || (how.named && againstOwed(value));
    if (!said || !how.wanted(value.id)) return value;
    done.push(value.id);
    return (held(value) ? reopen : noteRelease)(value, how.words, how.by);
  }
  for (const [k, v] of Object.entries(value)) {
    value[k] = released(v, how, done);
  }
  return value;
}

/** A talk of the matter itself, or a later one on it (`matter#2`). */
const onMatter = (matter) => (id) => !matter || id === matter
  || id.startsWith(`${matter}#`);

/** The held talks of `matter` in one file, reopened; ids to `done`. */
export function releaseFile(file, words, by, matter, done = []) {
  if (!file.endsWith('.json') || !fs.existsSync(file)
    || !fs.readFileSync(file, 'utf8').includes('"turns"')) return done;
  const before = done.length;
  const how = { words, by, wanted: onMatter(matter), named: !!matter };
  const value = released(readKept(file, null), how, done);
  if (done.length > before) keepJson(file, value);
  return done;
}

/** The ids of the talks reopened under `dir`; only files that hold a talk
 * are read, so another file's fault is not this answer's. */
export function releaseHeld(dir, words, by, matter) {
  const done = [];
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (fs.statSync(file).isFile()) {
      releaseFile(file, words, by, matter, done);
    }
  }
  return done;
}

/** The talk a floor verdict's row is about, as its shelf has it now. */
const floorTalk = (verdict) => talkShelf(path.dirname(verdict))
  .get(readKept(verdict, {}).talk?.id ?? '');

/** The release of one matter of the order; `seats` are the floor's. */
export async function releaseRow(orderFile, job, said, seats) {
  const { matter, words, by } = said;
  const verdicts = openRows(orderFile, job)
    .filter((r) => r.matter === matter && r.verdict).map((r) => r.verdict);
  let stillHeld = false;
  // the floor first: the walk below would reopen its talk unasked
  for (const file of new Set(verdicts)) {
    if (!held(floorTalk(file) ?? { turns: [] })) continue;
    await reopenAny({ file, words, by }, seats);
    stillHeld ||= held(floorTalk(file));
  }
  if (!stillHeld) {
    for (const d of heldDirs(orderFile, job)) {
      releaseHeld(d, words, by, matter);
    }
  }
  changeRows(orderFile, job, matter, (r) => (stillHeld
    ? { ...r, at: new Date().toISOString() } : null));
}
