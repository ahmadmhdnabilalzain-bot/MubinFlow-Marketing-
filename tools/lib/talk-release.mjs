// The answer to the alarm of a tool's held row: the talk the row names is
// reopened with the releaser's words, where it is filed, and the row is
// taken away. A floor piece goes by its verdict file (talk-reopen.mjs),
// which asks its maker; one still held keeps its row under a new time.
// `said.clock`: nobody answered; a silent talk is only asked again.
import fs from 'node:fs';
import path from 'node:path';
import { reopenAny } from '../talk-reopen.mjs';
import { changeRows, heldDirs, openRows } from './held-rows.mjs';
import { refreshTalks } from './talk-seat.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { afterRelease } from './held-join.mjs';
import { held, reasked, reopen, silent } from './talk-ruling.mjs';
import { keepJson, readKept } from './talks.mjs';

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns)
  && typeof v.state === 'string';

/** A second read that ended in a stop takes the words as they are. */
function heard(t, how, done) {
  done.push(t.id);
  return { ...t, turns: [...t.turns, { by: how.by, kind: 'event',
    text: how.words, at: new Date().toISOString(), released: true }] };
}

/** `value` with each held talk `wanted` in it reopened; ids to `done`. */
function released(value, how, done) {
  if (!value || typeof value !== 'object') return value;
  if (isTalk(value)) {
    if (how.clock) {
      if (!silent(value) || !how.wanted(value.id)) return value;
      done.push(value.id);
      return reasked(value, new Date().toISOString());
    }
    if (value.readStopped !== undefined
      && value.id.split(':')[1] === how.matter) return heard(value, how, done);
    // a run that died while asking again left neither hold nor answer
    if (!(held(value) || value.turns.at(-1)?.reasked)
      || !how.wanted(value.id)) return value;
    done.push(value.id);
    return reopen(value, how.words, how.by);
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
export function releaseFile(file, words, by, matter, done = [], clock) {
  if (!file.endsWith('.json') || !fs.existsSync(file)
    || !fs.readFileSync(file, 'utf8').includes('"turns"')) return done;
  const before = done.length;
  const how = { words, by, clock, matter, wanted: onMatter(matter) };
  let kept;
  try {
    kept = readKept(file, null);
  } catch {
    // an unreadable file holds its own row; it takes no words
    return done;
  }
  const value = released(kept, how, done);
  if (done.length > before) {
    keepJson(file, value);
    refreshTalks(file);
  }
  return done;
}

/** The talk files of `dir` a bare row of `matter` speaks for. */
function filesFor(dir, matter) {
  const rows = new Set(openRows(path.join(dir, 'order.json'))
    .map((r) => r.matter));
  // a piece's talk with its own `piece/talk` row is not this bare row's
  const theirs = (file) => {
    const piece = /^talks-(.+)\.json$/.exec(path.basename(file))?.[1];
    return piece && rows.has(`${piece}/${matter}`);
  };
  return fs.readdirSync(dir, { recursive: true })
    .map((name) => path.join(dir, String(name)))
    .filter((file) => fs.statSync(file).isFile() && !theirs(file));
}

export function releaseHeld(dir, words, by, matter, clock) {
  const done = [];
  for (const file of filesFor(dir, matter)) {
    releaseFile(file, words, by, matter, done, clock);
  }
  return done;
}

/** True where the talk `id` is still held in a file the row speaks for. */
function stillShut(dirs, matter, id) {
  const has = (v) => Boolean(v) && typeof v === 'object' && (v.id === id
    && Array.isArray(v.turns) ? held(v) : Object.values(v).some(has));
  return dirs.flatMap((d) => filesFor(d, matter)).some((file) => {
    if (!file.endsWith('.json')) return false;
    try { return has(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch {
      return false;
    }
  });
}

const SHUT = 'The release opened no talk.';

/** The row after a release: kept, saying so, where its talk stayed shut. */
const rowAfter = (dirs, matter, r) => (r.talk
  && stillShut(dirs, matter, r.talk) ? { ...r, why: r.why.includes(SHUT)
    ? r.why : `${r.why} ${SHUT}` } : afterRelease(r));

/** The talk a floor verdict's row is about, as its shelf has it now. */
const floorTalk = (verdict) => talkShelf(path.dirname(verdict))
  .get(readKept(verdict, {}).talk?.id ?? '');

/** What a floor talk still waits for: a hold the maker can be asked
 * about ('ask'), or an asking cut off before a word came ('cut'). */
const waiting = (t) => {
  const last = t?.turns.at(-1);
  if (t && (held(t) || last?.reasked)) return 'ask';
  return last?.released ? 'cut' : undefined;
};

/** The release of one matter of the order; `seats` are the floor's. */
export async function releaseRow(orderFile, job, said, seats) {
  const { matter, words, by } = said;
  const verdicts = openRows(orderFile, job)
    .filter((r) => r.matter === matter && r.verdict).map((r) => r.verdict);
  let stillHeld = false;
  // the floor first: the walk below would reopen its talk unasked
  for (const file of new Set(verdicts)) {
    if (waiting(floorTalk(file)) === 'ask') {
      await reopenAny({ file, words, by, clock: said.clock }, seats);
    }
    // its row stays until a word has come
    stillHeld ||= !!waiting(floorTalk(file));
  }
  if (!stillHeld) {
    for (const d of heldDirs(orderFile, job)) {
      releaseHeld(d, words, by, matter, said.clock);
    }
  }
  const dirs = heldDirs(orderFile, job);
  changeRows(orderFile, job, matter, (r) => (stillHeld
    ? { ...r, at: new Date().toISOString() } : rowAfter(dirs, matter, r)));
}
