// The talk on file is looked at before anything is reviewed, reworked or
// bought again. Only the confirmation still missing is asked, through the
// talk's own bounded askings. Closed: go on from there. Not closed: the
// run ends with TalkHeld and the held row is filed.
//
//   const got = await unfinished({ talks, save,   // or { shelf, id }
//     order, matter: piece, channel,              // or of: (t) => bool
//     rule: (t) => ..., have: (who, t) => ...,    // the channel's seats
//     confirm: (t) => ...,  // the asker's own yes, where none ruled
//     hold: (row) => fileHeld(orderFile, row) }); // or rowOn(order, row)
//
// 'none': no such talk. 'closed': the word came; a ruling against the work
// is now the maker's move. Else TalkHeld is thrown, its row in `.held`.
import { askUntil } from './talk-ask.mjs';
import { heldError, heldRow } from './held-row.mjs';
import { held, reasked, silentHeld } from './talk-ruling.mjs';
import { unsettled } from './talk-state.mjs';
import { haveOf, LATER, settle, talkProblems } from './talks.mjs';

/** Later runs that may ask the missing confirmation afresh. */
export const REASKS = 2;

const later = async () => LATER;
const ruled = (t) => t.ruler !== undefined;

/** Ruled on, or waiting on the asker's word; an open round is the flow's. */
const pending = (t, confirm) => unsettled(t)
  && (ruled(t) || silentHeld(t) || (!!confirm && t.state !== 'open'));

const asked = (t) => t.turns.slice(t.turns.findLastIndex((x) => x.released)
  + 1).filter((x) => x.reasked).length;

/** The asker's word on unruled work, counted on the kept talk. */
const reading = (confirm, save) => !confirm ? later : async (t) => {
  const got = await askUntil(t, t.asker, () => confirm(t), (reply) => {
    const h = haveOf(reply);
    return h.unread || !h.words ? undefined : h;
  }, save);
  return !got || got === LATER ? LATER
    : { settled: got.confirmed, words: got.words };
};

const specOf = (t, o, save) => ({ id: t.id, channel: t.channel,
  opener: t.asker, answerer: t.to, about: t.question, rule: o.rule,
  have: o.have, material: o.material, read: reading(o.confirm, save),
  again: later, act: later, save });

/** One pending talk taken as far as its confirmations; the talk after. */
async function close(talks, t, o, save) {
  const at = o.at ?? (() => new Date().toISOString());
  const i = talks.indexOf(t);
  if (silentHeld(t)) {
    if (asked(t) >= REASKS) return t;
    talks[i] = reasked(t, at());
    await save?.();
  }
  try {
    return await settle(talks, specOf(talks[i], o, save), at);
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

export async function unfinished(o) {
  const { talks, save } = talksOf(o);
  const due = talks.filter((t) => about(o)(t) && pending(t, o.confirm));
  for (const t of due) {
    const now = await close(talks, t, o, save);
    const why = stays(now);
    if (why === undefined) continue;
    const at = (o.at ?? (() => new Date().toISOString()))();
    const row = heldRow({ order: o.order, matter: o.matter,
      seat: now.ruler && !now.turns.some((x) => x.kind === 'ruling')
        ? now.ruler : now.to, why: `${o.matter} is held: ${why}`, at });
    await o.hold?.(row);
    throw Object.assign(heldError(row), { name: 'TalkHeld' });
  }
  return due.length ? 'closed' : 'none';
}
