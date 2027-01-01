// The talk on file is looked at before anything is reviewed, reworked or
// bought again. Only the confirmation still missing is asked, through the
// talk's own bounded askings. Closed: go on from there. Not closed: the
// run ends with TalkHeld and the held row is filed.
//
//   await unfinished({ talks, save,   // or { shelf, id }
//     order, matter: piece, channel,   // order: job number; or of: (t) =>
//     file, // the order file; or dir: the job folder; or on: the order
//     key: (talkId) => ..., // the row's matter, where ids repeat
//     rule: (t) => ..., have: (who, t) => ...,    // the channel's seats
//     material: () => work,            // what a ruling is asked about
//     confirm: (t) => ... });          // the asker's yes, where none ruled
//
// Call it before a step redoes anything, and after the step's own talk.
// It alone files and removes a talk's held row: one a talk, its matter the
// talk's id (what a release reopens). 'none' or 'closed': go on. Held:
// TalkHeld is thrown, the row in `.held`.
import { failing } from './talk-held.mjs';
import { atHomeIfNone } from './talk-home.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { askUntil } from './talk-ask.mjs';
import { leftToClock } from './talk-left.mjs';
import { fileHeld, fileHeldIn, rowOn } from './held-file.mjs';
import { afterTalk, doorsRow, joinRows, sameHold }
  from './held-join.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { changeRows, orderRows } from './held-rows.mjs';
import { owedCheck } from './talk-asker.mjs';
import { due, woken } from './talk-due.mjs';
import { handUps, managerOwes } from './talk-manager.mjs';
import { silentDays } from './lift-words.mjs';
import { held, silentHeld } from './talk-ruling.mjs';
import { unasked, unlifted, unsettled, waits }
  from './talk-state.mjs';
import { haveOf, LATER, settle, talkProblems } from './talks.mjs';

const later = async () => LATER;
const ruled = (t) => t.ruler !== undefined;

/** Ruled on, or waiting on the asker's word; an open round is the flow's. */
const pending = (t, confirm) => unsettled(t)
  && (ruled(t) || silentHeld(t) || (!!confirm && t.state !== 'open'));

/** The asker's word on unruled work, counted on the kept talk; silence to
 * the last asking is filed as a fact, and holds. */
const reading = (confirm, save, at) => !confirm ? later : async (t) => {
  const got = await askUntil(t, t.asker, () => confirm(t), (reply) => {
    const h = haveOf(reply);
    return h.unread || !h.words ? undefined : h;
  }, save);
  if (got === undefined) {
    t.turns.push({ by: t.asker, kind: 'event',
      text: `${t.asker} gave no confirmation.`, at: at(), refusal: true,
      silent: true });
    await save?.();
  }
  return !got || got === LATER ? LATER
    : { settled: got.confirmed, words: got.words };
};

/** The work filed on the talk, for a door that holds none of its own when
 * it takes the talk up again; none filed, and no ruling is asked. */
const filed = (t) => t.work
  ?? t.turns?.find((x) => x.kind === 'answer')?.text ?? t.answer;

const specOf = (t, o, save, at) => ({ id: t.id, channel: t.channel,
  opener: t.asker, answerer: t.to, about: t.question, rule: o.rule,
  have: o.have, lift: o.lift, material: o.material ?? (() => filed(t)),
  read: reading(o.confirm, save, at), nextRun: o.nextRun,
  again: later, act: later, save });

/** One pending talk taken as far as its confirmations; the talk after. */
async function close(talks, id, o, save, at) {
  // by id: a caller's save may read the talks again
  const i = talks.findIndex((x) => x.id === id);
  const t = talks[i];
  if (!t) return undefined;
  // the same command run again asks a side's no again too; a silent
  // manager is woken inside the talk
  const side = !managerOwes(t);
  if ((silentHeld(t) || managerOwes(t)) && !due(t, at(), side)) return t;
  if (silentHeld(t) && side) {
    talks[i] = woken(t, at(), true);
    await save?.();
  }
  try {
    return await settle(talks, specOf(talks[i], o, save, at), at);
  } catch (e) {
    if (!held(talks[i])) throw e;
    return talks[i];
  }
}

/** Why the talk still holds the matter; undefined where it does not. */
export const stays = (t) => (held(t) || failing(t) || unlifted(t)
  || unasked(t) || (t.back && waits(t))
  || (t.state !== 'confirmed' && (ruled(t) || t.state !== 'open'))
  ? talkProblems([t])[0] : undefined);

function talksOf(o) {
  if (!o.shelf) return { talks: o.talks ?? [], save: o.save };
  // the matter's talks are a line: the newest is the one in hand
  const line = [o.shelf.get(o.id)].filter(Boolean);
  for (let t; line.length
    && (t = o.shelf.get(`${o.id}:${line.length + 1}`));) line.push(t);
  const talks = line.slice(-1);
  return { talks, save: () => o.shelf.put(talks[0]) };
}

const about = (o) => o.of ?? ((t) => (!o.channel || t.channel === o.channel)
  && t.id.split(/[:#]/).includes(o.matter));

/** `r` joined with the hold `row`, under the job the road names. */
const renamed = (r, row) => (sameHold(r, row)
  ? joinRows({ ...r, order: row.order }, row) : r);

/** A held row of `id` that is this talk's: a road's own names none. */
const theirs = (id, talk) => (r) => r.kind === 'held' && r.matter === id
  && r.talk === talk;

/** Where the rows lie: `has`, `put` and `drop` by the talk's id. */
function rowsOf(o) {
  if (o.on) {
    return { has: (row) => o.on.approvals?.some((r) => sameHold(r, row)),
      put: (row) => rowOn(o.on, row),
      join: (row) => {
        const had = o.on.approvals ?? [];
        if (!had.some((r) => sameHold(r, row))) return false;
        o.on.approvals = had.map((r) => renamed(r, row));
        return true;
      },
      drop: (id, talk) => {
        const had = o.on.approvals ?? [];
        const mine = theirs(id, talk);
        if (had.some(mine)) {
          o.on.approvals = had
            .flatMap((r) => (mine(r) ? afterTalk(r) ?? [] : [r]));
        }
      },
      raise: (id, handUp) => o.on.approvals.filter((r) => r.matter === id
        && (r.handUp ?? 0) < handUp).forEach((r) => { r.handUp = handUp; }) };
  }
  const file = o.file ?? (o.dir && path.join(o.dir, 'order.json'));
  if (!file) {
    throw new Error(`unfinished ${o.matter}: name file, dir or on for the `
      + 'held rows');
  }
  return { has: (row) => orderRows(file, o.order)
    .some((r) => sameHold(r, row)),
    put: (row) => (fs.existsSync(file) ? fileHeld(file, row)
      : fileHeldIn(path.dirname(file), row)),
    raise: (id, handUp) => changeRows(file, o.order, id,
      (r) => ((r.handUp ?? 0) < handUp ? { ...r, handUp } : r)),
    // whatever job the row was filed under, it is this order's
    join: (row) => {
      if (!orderRows(file).some((r) => sameHold(r, row))) return false;
      changeRows(file, undefined, row.matter, (r) => renamed(r, row));
      return true;
    },
    drop: (id, talk) => changeRows(file, o.order, id,
      (r) => (theirs(id, talk)(r) ? afterTalk(r) : r)) };
}

/** The seat a row goes to: the one the last turn names, else who waits. */
export const waitsFor = (t) => t.turns.at(-1)?.row ?? (t.ruler
  && (managerOwes(t) || !t.turns.some((x) => x.kind === 'ruling'))
  ? t.ruler : t.to);

/** The one row of a hold, filed once; it says how often the matter has
 * since gone up past a silent manager. `more`: { talk, reason } and
 * what else the row already carries. */
function note(rows, o, matter, seat, why, handUp, more = {}) {
  const said = [why.replace(/\.+$/, ''), more.reason].filter(Boolean)
    .join('. ');
  const row = heldRow({ ...more, order: o.order, matter, seat, handUp,
    why: said,
    at: (o.at ?? (() => new Date().toISOString()))() });
  // a road that knows its job joins the hold where it already lies, under
  // any name; else the door's row joins what a step filed for the talk
  const joined = !o.guessed && rows.join(row);
  if (!joined && (!rows.has(row) || doorsRow(row))) rows.put(row);
  if (handUp) rows.raise(row.matter, handUp);
  return row;
}

/** How often the matter has since gone up: past a silent manager, and for
 * each day the seats of a "stands" stayed silent. The row clock tells the
 * Account Manager each time it rises. */
export const raised = (t) => handUps(t) + silentDays(t);

/** A held talk the sweep found: its row, unless it has one. */
export const noteTalk = (t, o, matter) => note(rowsOf(o), o, matter,
  waitsFor(t), `talk ${t.id} is held: ${talkProblems([t])[0]}`, raised(t),
  { ...o.keep, talk: t.id, ...(o.reason && { reason: o.reason }) });

/** The row of a talk something other than a seat holds says what does:
 * `since` is when that began, and stays while it lasts. */
export function noteStuck(t, o, why) {
  const rows = rowsOf(o);
  const now = new Date().toISOString();
  // a reason of the talk's own, beside the door's: it goes when the talk
  // lets go, and `since` is when the first such reason began
  const row = heldRow({ order: o.order, matter: t.id, seat: t.to,
    why: `talk ${t.id} ${why}.`, at: now, talk: t.id, owner: 'talk',
    since: now });
  if (!rows.join(row)) rows.put(row);
}

/** A talk file nobody can read holds, and the alarm says which. */
export const noteUnreadable = (name, why, o) => note(rowsOf(o), o, name,
  'operations-manager', `talk file ${name} cannot be read: ${why}`);

export async function unfinished(o) {
  const rows = rowsOf(o);
  const key = o.key ?? ((id) => id);
  const { talks, save } = talksOf(o);
  // the door files where this caller's rows lie, under its key
  atHomeIfNone(talks, { job: o.order, key: o.key, ...(o.on ? { on: o.on }
    : { rows: o.file ?? path.join(o.dir, 'order.json') }) });
  const at = o.at ?? (() => new Date().toISOString());
  const mine = () => talks.filter(about(o));
  const due = mine().filter((t) => pending(t, o.confirm));
  for (const t of due) await close(talks, t.id, o, save, at);
  const taken = new Set(due.map((t) => t.id));
  let first;
  // the rows follow the talks: one for each that holds, none for the rest
  for (const t of mine()) {
    const clock = await leftToClock(t, at()) && { clock: true };
    const why = taken.has(t.id) ? stays(t)
      : (held(t) || failing(t) || unlifted(t) || unasked(t)
        ? talkProblems([t])[0] : undefined);
    if (why === undefined) {
      // work nobody has read keeps its row, also once the clock woke it:
      // the run goes on to ask, and a run that never comes is not silent
      if (owedCheck(t)) {
        note(rows, { ...o, at }, key(t.id), waitsFor(t),
          `${o.matter} is held: the new work is not read yet${o.note ?? ''}`, 0,
          { talk: t.id, owner: 'door', ...clock });
        continue;
      }
      // open, and its seat not yet due: the row stays for the clock
      if (clock) {
        note(rows, { ...o, at }, key(t.id), waitsFor(t),
          `${o.matter} is held: ${talkProblems([t])[0]}${o.note ?? ''}`, 0,
          { talk: t.id, owner: 'door', ...clock });
        continue;
      }
      rows.drop(key(t.id), t.id);
      continue;
    }
    const row = note(rows, { ...o, at }, key(t.id), waitsFor(t),
      `${o.matter} is held: ${why}${o.note ?? ''}`, raised(t),
      // these words are the talk's: the door's own take their place
      { talk: t.id, owner: 'door', ...clock });
    // a failed make whose time has come has its row and stops no one: the
    // caller's own run is the next try
    if (!(failing(t) && !held(t) && at() >= (t.notBefore ?? ''))) {
      first ??= row;
    }
  }
  if (first) {
    throw Object.assign(heldError(first), { name: 'TalkHeld' });
  }
  return due.length ? 'closed' : 'none';
}
