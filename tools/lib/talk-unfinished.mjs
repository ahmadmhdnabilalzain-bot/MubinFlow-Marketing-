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
import fs from 'node:fs';
import path from 'node:path';
import { askUntil } from './talk-ask.mjs';
import { fileHeld, fileHeldIn, rowOn, rowsOff } from './held-file.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { held, reasked, silentHeld } from './talk-ruling.mjs';
import { unsettled } from './talk-state.mjs';
import { haveOf, LATER, settle, talkProblems } from './talks.mjs';

/** The come-back rhythm, in minutes after the hold; the last repeats. */
export const COME_BACK = [10, 60, 360];

const later = async () => LATER;
const ruled = (t) => t.ruler !== undefined;

/** Ruled on, or waiting on the asker's word; an open round is the flow's. */
const pending = (t, confirm) => unsettled(t)
  && (ruled(t) || silentHeld(t) || (!!confirm && t.state !== 'open'));

/** Minutes after it was first held that asking `n` (from 0) is due: 10,
 * 60, then every 360. The order's clock keeps the same (order-held.ts). */
export const dueAfter = (n) => (n < COME_BACK.length ? COME_BACK[n]
  : COME_BACK.at(-1) * (n - COME_BACK.length + 2));

/** A new answer asks at once; else the come-back time must have passed. */
function dueAgain(t, now) {
  const since = t.turns.slice(t.turns.findLastIndex((x) => x.released) + 1);
  const refused = since.findLastIndex((x) => x.refusal);
  if (since.slice(refused + 1).some((x) => x.kind === 'answer')) return true;
  const n = since.filter((x) => x.reasked).length;
  const first = since.find((x) => x.refusal) ?? since.at(-1);
  return Date.parse(now) - Date.parse(first.at) >= dueAfter(n) * 60_000;
}

/** The asker's word on unruled work, counted on the kept talk; silence to
 * the last asking is filed as a fact, and holds. */
const reading = (confirm, save, at) => !confirm ? later : async (t) => {
  const got = await askUntil(t, t.asker, () => confirm(t), (reply) => {
    const h = haveOf(reply);
    return h.unread || !h.words ? undefined : h;
  }, save);
  if (got === undefined) {
    t.turns.push({ by: t.asker, kind: 'event',
      text: `${t.asker} gave no confirmation.`, at: at(), refusal: true });
    await save?.();
  }
  return !got || got === LATER ? LATER
    : { settled: got.confirmed, words: got.words };
};

const specOf = (t, o, save, at) => ({ id: t.id, channel: t.channel,
  opener: t.asker, answerer: t.to, about: t.question, rule: o.rule,
  have: o.have, material: o.material,
  read: reading(o.confirm, save, at),
  again: later, act: later, save });

/** One pending talk taken as far as its confirmations; the talk after. */
async function close(talks, id, o, save, at) {
  // by id: a caller's save may read the talks again
  const i = talks.findIndex((x) => x.id === id);
  const t = talks[i];
  if (!t) return undefined;
  if (silentHeld(t)) {
    if (!dueAgain(t, at())) return t;
    talks[i] = reasked(t, at());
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
const stays = (t) => (held(t)
  || (t.state !== 'confirmed' && (ruled(t) || t.state !== 'open'))
  ? talkProblems([t])[0] : undefined);

function talksOf(o) {
  if (!o.shelf) return { talks: o.talks ?? [], save: o.save };
  const talks = [o.shelf.get(o.id)].filter(Boolean);
  return { talks, save: () => o.shelf.put(talks[0]) };
}

const about = (o) => o.of ?? ((t) => (!o.channel || t.channel === o.channel)
  && t.id.split(/[:#]/).includes(o.matter));

/** Where the rows lie: `has`, `put` and `drop` by the talk's id. */
function rowsOf(o) {
  if (o.on) {
    return { has: (id) => o.on.approvals?.some((r) => r.matter === id),
      put: (row) => rowOn(o.on, row), drop: (id) => rowsOff(o.on, [id]) };
  }
  const file = o.file ?? (o.dir && path.join(o.dir, 'order.json'));
  if (!file) {
    throw new Error(`unfinished ${o.matter}: name file, dir or on for the `
      + 'held rows');
  }
  return { has: (id) => openRows(file, o.order).some((r) => r.matter === id),
    put: (row) => (fs.existsSync(file) ? fileHeld(file, row)
      : fileHeldIn(path.dirname(file), row)),
    drop: (id) => changeRows(file, o.order, id, () => null) };
}

const waitsFor = (t) => (t.ruler && !t.turns.some((x) => x.kind === 'ruling')
  ? t.ruler : t.to);

/** The one row of a matter, filed once. */
function note(rows, o, matter, seat, why) {
  const row = heldRow({ order: o.order, matter, seat, why,
    at: (o.at ?? (() => new Date().toISOString()))() });
  if (!rows.has(row.matter)) rows.put(row);
  return row;
}

/** A held talk the sweep found: its row, unless it has one. */
export const noteTalk = (t, o, matter) => note(rowsOf(o), o, matter,
  waitsFor(t), `talk ${t.id} is held: ${talkProblems([t])[0]}`);

/** A talk file nobody can read holds, and the alarm says which. */
export const noteUnreadable = (name, why, o) => note(rowsOf(o), o, name,
  'operations-manager', `talk file ${name} cannot be read: ${why}`);

export async function unfinished(o) {
  const rows = rowsOf(o);
  const key = o.key ?? ((id) => id);
  const { talks, save } = talksOf(o);
  const at = o.at ?? (() => new Date().toISOString());
  const mine = () => talks.filter(about(o));
  const due = mine().filter((t) => pending(t, o.confirm));
  for (const t of due) await close(talks, t.id, o, save, at);
  const taken = new Set(due.map((t) => t.id));
  let first;
  // the rows follow the talks: one for each that holds, none for the rest
  for (const t of mine()) {
    const why = taken.has(t.id) ? stays(t)
      : (held(t) ? talkProblems([t])[0] : undefined);
    if (why === undefined) {
      if (rows.has(key(t.id))) rows.drop(key(t.id));
      continue;
    }
    const row = note(rows, { ...o, at }, key(t.id), waitsFor(t),
      `${o.matter} is held: ${why}`);
    first ??= row;
  }
  if (first) {
    throw Object.assign(heldError(first), { name: 'TalkHeld' });
  }
  return due.length ? 'closed' : 'none';
}
