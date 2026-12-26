// The answer to the alarm of a tool's held row: the talk the row names is
// reopened with the releaser's words, where it is filed, and the row is
// taken away. A floor piece goes by its verdict file (talk-reopen.mjs),
// which asks its maker; one still held keeps its row under a new time.
// `said.clock`: nobody answered; a silent talk is only asked again.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { reopenAny } from '../talk-reopen.mjs';
import { changeRows, heldDirs, openRows } from './held-rows.mjs';
import { refreshTalks } from './talk-seat.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { afterRelease } from './held-join.mjs';
import { held, reasked, reopen, silent } from './talk-ruling.mjs';
import { keepJson, readKept } from './talks.mjs';

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns)
  && typeof v.state === 'string';

/** A ruling against, not yet met: what its release says is for the maker,
 * confirmed or not. */
const againstOwed = (t) => t.ruler !== undefined && t.stands === false
  && !t.acted;

/** Words filed with nothing reopened: a second read that ended in a stop,
 * and a ruling against that is not held, take them as they are. */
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
    const shut = held(value) || value.turns.at(-1)?.reasked;
    if (!(shut || (how.matter && againstOwed(value)))
      || !how.wanted(value.id)) return value;
    if (!shut) return heard(value, how, done);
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
  // read and written under one hold of the lock: nothing slips between
  withFile(file, () => {
    let kept;
    try {
      kept = readKept(file, null);
    } catch {
      // an unreadable file holds its own row; it takes no words
      return;
    }
    const value = released(kept, how, done);
    if (done.length > before) {
      keepJson(file, value);
      refreshTalks(file);
    }
  });
  return done;
}

/** The ids of the talks reopened under `dir`; only files that hold a talk
 * are read, so another file's fault is not this answer's. */
export function releaseHeld(dir, words, by, matter, clock) {
  const done = [];
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (fs.statSync(file).isFile()) {
      releaseFile(file, words, by, matter, done, clock);
    }
  }
  return done;
}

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

/** True where the chat talks of `dir` were run and `matter` still holds:
 * only a talk confirmed with its reply sent holds nothing. What cannot be
 * told (the hold switched on, a draft gone) is never "nothing held". */
async function chatHeld(dir, matter, chat) {
  if (!fs.existsSync(path.join(dir, 'talks'))) return false;
  const { chatTalkOf, settleChatTalks } = await import('./chat-settle.mjs');
  await settleChatTalks(dir, chat);
  const t = chatTalkOf(dir, matter);
  return !!t && !(t.state === 'confirmed' && t.sent);
}

/** The release of one matter of the order; `seats` are the floor's, and
 * `seats.chat` what a chat talk is asked with. */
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
      // a chat talk has no step of its own to run again: it is run here
      stillHeld ||= await chatHeld(d, matter, seats?.chat);
    }
  }
  // a talk a dead run left open keeps its one row until it closes: the
  // clock only starts its step again
  changeRows(orderFile, job, matter, (r) => {
    if (stillHeld) return { ...r, at: new Date().toISOString() };
    return said.clock && r.open ? r : afterRelease(r);
  });
}
