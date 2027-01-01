// The answer to the alarm of a tool's held row: the talk the row names is
// reopened with the releaser's words, where it is filed, and the row is
// taken away. A floor piece goes by its verdict file (talk-reopen.mjs),
// which asks its maker; one still held keeps its row under a new time.
// `said.clock`: nobody answered; a silent talk is only asked again.
import { wakeMet } from './page-met-wait.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { reopenAny } from '../talk-reopen.mjs';
import { changeRows, heldDirs, openRows, teamRoot }
  from './held-rows.mjs';
import { askNow } from './first-judging.mjs';
import { grant } from './paid-pictures.mjs';
import { releaseSend, stands } from './paid-release.mjs';
import { freeTakes } from './lost-takes.mjs';
import { refreshTalks } from './talk-seat.mjs';
import { stillWaits } from './talk-ask.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { afterRelease } from './held-join.mjs';
import { releasePaid as releasePaidFile } from './needed-file.mjs';
import { heldList, writeList } from './held-list.mjs';
import { held, keepsRow, reasked, reopen, silent }
  from './talk-ruling.mjs';
import { resting, unended } from './talk-held.mjs';
import { refusedWhy } from './lift-words.mjs';
import { handedBack, superseded } from './talk-superseded.mjs';
import { owedYes, unlifted } from './talk-state.mjs';
import { keepJson, readKept } from './talks.mjs';
import { talkAt } from './team-rows.mjs';
import { talkMatter } from './picture-client.mjs';
import { clockDue } from './silent-judge.mjs';
import { refuseAnswered } from './release-guard.mjs';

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

/** A stopped finding asks the manager; a hard one let stand asks the
 * checker. */
const asksAgain = (t) => t.channel === 'contact-check' && (t.stopped
  ? t.stands === false : Boolean(t.hard?.length) && t.stands === true
    && t.state === 'confirmed');

/** `value` with each held talk `wanted` in it reopened; ids to `done`. */
function released(value, how, done) {
  if (!value || typeof value !== 'object') return value;
  // a finding of the contact check that a release asks about again
  if (isTalk(value) && asksAgain(value) && !how.clock
    && how.wanted(value.id)) {
    done.push(value.id);
    return { ...value, turns: [...value.turns, { by: how.by, kind: 'event',
      text: how.words, at: new Date().toISOString(), released: true }] };
  }
  if (isTalk(value)) {
    if (how.clock) {
      if (!(silent(value) || unended(value))
        || !how.wanted(value.id)) return value;
      done.push(value.id);
      return reasked(value, new Date().toISOString());
    }
    if (value.readStopped !== undefined
      && value.id.split(':')[1] === how.matter) return heard(value, how, done);
    // replaced, whatever replaced it, and released by name: the person has
    // judged it, unless a "no" is owed on the very bytes it would pass
    const refused = value.owedNo && (value.latest ?? value.content)
      === value.content;
    if (value.replacedBy && !value.judged && how.matter
      && !refused && how.wanted(value.id)) {
      return { ...heard(value, how, done), judged: `released by ${how.by}` };
    }
    // two works under one name: the release ends the older talk
    if (value.unclear && how.wanted(value.id)) {
      done.push(value.id);
      return superseded(value, `the release of ${how.by}`);
    }
    // a "stands" that lifted nothing: the finding goes back to its maker
    if (unlifted(value) && how.wanted(value.id)) {
      done.push(value.id);
      return handedBack(value, how);
    }
    // a run that died while asking again left neither hold nor answer
    const shut = held(value) || resting(value)
      || value.turns.at(-1)?.reasked;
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

/** Takes away a row no talk can end: the file it names holds none. */
export function closeLostRow(matter) {
  const file = path.join(teamRoot(), 'held.json');
  return withFile(file, () => {
    const rows = heldList(file) ?? [];
    const left = rows.filter((r) => r.matter !== matter || r.gate
      || (r.talkFile && talkAt(r.talkFile, r.talk)));
    if (left.length === rows.length) return false;
    writeList(file, left);
    return true;
  });
}

/** The held talk of a team row opened with the words; false where its file
 * holds no such held talk. A ruled talk that waits on work is not held: it
 * takes no words here and keeps its row. */
function openedAt({ talkFile, talk }, words, by, matter, clock) {
  const t = talkFile && talkAt(talkFile, talk);
  if (!t || !(held(t) || resting(t) || t.turns.at(-1)?.reasked)) {
    return false;
  }
  return releaseFile(talkFile, words, by, matter, [], clock).length > 0;
}

/** The release of a row of the list of all jobs: its talk is opened first,
 * and only then the row goes. 'none' where there is no row; where nothing
 * opened the row stays: 'ruled' (its talk waits on work), 'lost' (no talk
 * on its file), 'gate' (a gate's own row). */
export function releaseTeamRow(matter, words, by) {
  const file = path.join(teamRoot(), 'held.json');
  return withFile(file, () => {
    const rows = heldList(file) ?? [];
    const mine = rows.filter((r) => r.matter === matter);
    if (!mine.length) return 'none';
    if (mine.some((r) => r.gate)) return 'gate';
    const opened = mine.filter((r) => openedAt(r, words, by, matter));
    if (!opened.length) {
      return mine.some((r) => r.talkFile && talkAt(r.talkFile, r.talk))
        ? 'ruled' : 'lost';
    }
    writeList(file, rows.filter((r) => !opened.includes(r)));
    return 'opened';
  });
}

/** A file that cannot be looked at holds no talk to reopen; its own
 * reader says what is wrong with it. */
const isFile = (file) => {
  try { return fs.statSync(file).isFile(); } catch { return false; }
};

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
    .filter((file) => isFile(file) && !theirs(file));
}

export function releaseHeld(dir, words, by, matter, clock) {
  const done = [];
  for (const file of filesFor(dir, matter)) {
    releaseFile(file, words, by, matter, done, clock);
  }
  return done;
}

/** How late a copy of a talk is, whatever file holds it: by its turns, then
 * by how far the two seats got. A verdict file keeps the talk as it was. */
function says(t) {
  const seen = t.lifted === true || t.lifted === 'own' ? 3
    : t.lifted === false && !t.liftWaits ? 2 : t.liftWaits ? 1 : 0;
  return t.turns.length * 4 + seen;
}

/** The talk `id` as the fullest copy under the row has it, where it still
 * keeps its row (talk-ruling.mjs keepsRow). */
function stillShut(dirs, matter, id) {
  const copies = [];
  const has = (v) => {
    if (!v || typeof v !== 'object') return;
    if (v.id === id && Array.isArray(v.turns)) copies.push(v);
    else Object.values(v).forEach(has);
  };
  dirs.flatMap((d) => filesFor(d, matter)).forEach((file) => {
    if (!file.endsWith('.json')) return;
    try { has(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch {
      // an unreadable file holds its own row
    }
  });
  const full = copies.sort((a, b) => says(b) - says(a))[0];
  return full && keepsRow(full) ? full : undefined;
}

const SHUT = 'The release opened no talk.';

/** A kept row as it now reads: a refusal both seats have answered is
 * written on it, with nothing left for the clock. */
function shutRow(r, t) {
  if (!unlifted(t) || t.liftWaits) {
    return { ...r, why: r.why.includes(SHUT) ? r.why : `${r.why} ${SHUT}` };
  }
  const { clock: _, ...row } = r;
  return { ...row, at: new Date().toISOString(),
    why: `${r.why.split(' is held: ')[0]} is held: ${refusedWhy(t)}` };
}

/** The row after a release: the one place that takes away a talk's row. */
function rowAfter(dirs, matter, r) {
  const t = r.talk && stillShut(dirs, matter, r.talk);
  return t ? shutRow(r, t) : afterRelease(r);
}

/** The talk a floor verdict's row is about, as its shelf has it now. */
const floorTalk = (verdict) => talkShelf(path.dirname(verdict))
  .get(readKept(verdict, {}).talk?.id ?? '');

/** What a floor talk still waits for: a hold the maker can be asked
 * about ('ask'), or an asking cut off before a word came ('cut'). */
const waiting = (t) => {
  const last = t?.turns.at(-1);
  // ruled work a seat was asked about and gave nothing on still waits
  const mute = t && !t.acted && resting(t);
  if (t && (held(t) || owedYes(t) || last?.reasked || mute)) return 'ask';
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
  refuseAnswered(orderFile, job, said);
  if (!said.clock) wakeMet(orderFile, matter);
  // a paid send with no answer: the release lets one more go
  const paid = matter?.startsWith('paid:')
    ? releaseSend(orderFile, job, matter, said.answer) : undefined;
  // an answer already acted on frees nothing and touches no row
  if (paid && said.answer && !paid.let) return false;
  const sent = paid?.found;
  const mine = openRows(orderFile, job).filter((r) => r.matter === matter);
  const verdicts = mine.filter((r) => r.verdict).map((r) => r.verdict);
  // a person's release of spent makes gives one more (paid-pictures.mjs)
  const spent = said.clock ? [] : mine.filter((r) => r.makes);
  if (spent.length && !(words?.trim() && by)) {
    throw new Error(`${matter}: a release names who releases it and why`);
  }
  for (const f of new Set(spent.map((r) => r.makes))) grant(f, words, by);
  // a row of the team's list names the file its talk lies in: one that
  // opens nothing keeps its row
  const shut = new Set(mine.filter((r) => r.talkFile
    && !openedAt(r, words, by, matter, said.clock)).map((r) => r.talkFile));
  let stillHeld = false;
  let opened = 0;
  // the floor first: the walk below would reopen its talk unasked
  for (const file of new Set(verdicts)) {
    // the clock also owes a seat still silent over a "stands"
    const owed = () => said.clock && floorTalk(file)?.liftWaits;
    // the clock leaves a mute seat alone until its time has come
    const now = floorTalk(file);
    const early = said.clock && now && !now.acted && resting(now)
      && await stillWaits(now, now.calls.at(-1).by);
    if (!early && (waiting(now) === 'ask' || owed())) {
      await reopenAny({ file, words, by, clock: said.clock }, seats);
    }
    // its row stays until a word has come
    stillHeld ||= !!waiting(floorTalk(file)) || !!owed();
  }
  if (!stillHeld) {
    for (const d of heldDirs(orderFile, job)) {
      opened += releaseHeld(d, words, by, talkMatter(matter), said.clock)
        .length;
      // a chat talk has no step of its own to run again: it is run here
      stillHeld ||= await chatHeld(d, matter, seats?.chat);
    }
  }
  const dirs = heldDirs(orderFile, job);
  if (!said.clock) opened += freeTakes(dirs, matter);
  // a person asks at once: no clock holds a judging back after that
  if (!said.clock) {
    for (const d of [path.dirname(orderFile), ...dirs]) askNow(d, matter);
  }
  // a talk a dead run left open keeps its one row until it closes: the
  // clock only starts its step again, and its look never takes away a row
  // that waits on the spend gate
  // a paid file released as gone may be bought once more
  if (!said.clock) {
    openRows(orderFile, job).filter((r) => r.matter === matter)
      .forEach((r) => releasePaidFile(r.gone));
  }
  if (said.clock) clockDue(orderFile, matter);
  // a paid row's go-on that found nothing never ends in silence
  const none = !said.clock && (matter?.startsWith('paid:') ? sent === 0
    : /(^|\/)made-/.test(matter) && !opened && !spent.length);
  changeRows(orderFile, job, matter, (r) => {
    if (none) return stands(r);
    // a gate's row goes when the gate passes, never by words; the clock's
    // look only notes its time
    if (r.gate) {
      return said.clock ? { ...r, at: new Date().toISOString() } : r;
    }
    if (shut.has(r.talkFile)) return r;
    if (stillHeld) return { ...r, at: new Date().toISOString() };
    return said.clock && r.open ? r : rowAfter(dirs, matter, r);
  });
  return undefined;
}
