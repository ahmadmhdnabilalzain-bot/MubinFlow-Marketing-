// The card-preview talk (org/talk-channels.json): the fact reader refuses
// a picture and the prompt writer makes the second and last one. From
// there the talk is in words; after three rounds the manager above both
// rules whether the better picture stands. What code holds against a
// picture is an event, never a seat's words.
import { atHome } from './talk-home.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { agentSeat, doorSeats, talksAt } from './talk-seats.mjs';
import { dataOf, FORM, verdictOf } from './talk-say.mjs';
import { fitting, heldOf, mayBuy, refusedToo, refusedWork }
  from './paid-pictures.mjs';
import { askOrSilent } from './talk-ask.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { ruledText } from './talk-state.mjs';
import { LATER, ruleOf } from './talks.mjs';
import { settle } from './talks.mjs';
import { holds } from './talk-say.mjs';

export const READER = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULE = ' "stands" true: the better of the two pictures is used, '
  + 'save that a picture with a fault no ruling lifts stays held; false: '
  + 'the card is held. No third picture is bought.';

const facts = (pictures) => pictures.map((p, n) => {
  const held = p.faults && heldOf(p);
  const none = p.file ? 'not read' : 'paid for and never received (lost)';
  return `picture ${n + 1}: ${(p.faults ?? []).join('; ') || none}${
    held?.length ? ` (no ruling lifts, so it stays held: ${
      held.join('; ')})` : ''}`;
}).join(' | ');
const spent = (words) => `The reader holds: ${words}\nEvent: every paid `
  + `picture is made and no further one is bought. ${holds('answer')}`;
const readable = (text) => {
  try {
    const v = verdictOf(text);
    return typeof v.settled === 'boolean' && v.words?.trim() ? v
      : undefined;
  } catch { return undefined; }
};
const overruled = (order) => 'The manager ruled that the picture cannot '
  + `stay: ${order}\n${holds('answer')}`;

/** An empty answer is asked once more; a second stops the talk. The
 * check's faults go beside each task. */
export const door = (card, k, d) => async (q) => {
  const task = `${q.task}\n\nEvent: held to the records: ${facts(
    fitting(k.paid, k.drawn))}`;
  const once = () => k.talker({ ...q, task, step: 'review', card: card.id });
  const first = await once();
  return first.text?.trim() ? first : once();
};

/** One seat's own answer to `task`. */
async function wordOf(ask, agent, task, no) {
  const { model, system } = await agentSeat(agent);
  return ask({ channel: 'card-preview', agent, model, system,
    task: no ? `${task}\n\n${no.text}` : task,
    ...(no ? { files: no.files } : {}) });
}

/** Where a new picture is handed in once no paid take is left. */
export const handIn = (out, card) => path.join(out,
  `${card.id}-handed.png`);
export const wayIn = (out, card) => 'No paid take is left: hand a new '
  + `picture in as ${handIn(out, card)}; the next run reads and judges it`;

/** The ruled picture: the reader's yes on its own bytes and the ruling;
 * a fault it reads on the picture is its no. */
const checkOf = (ask, k, paid) => async (t) => {
  const p = fitting(paid, k.drawn).filter((x) => x.file).at(-1);
  if (p.faults?.length) return false;
  const { model, system } = await agentSeat(READER);
  // until the reader's yes, the picture is not the card, however it reads
  p.unmet = true;
  paid.save();
  const yes = await askerCheck(t, async (task) => (await ask({
    channel: 'card-preview', agent: READER, model, system, task,
    files: [{ name: p.file, bytes: k.shown.get(p.file) }] })).text,
  { work: p.file, ruling: ruledText(t), reading: p.said });
  // the picture accepted on the ruling is the card, however it came
  if (yes) {
    delete p.unmet;
    p.judged = true;
  }
  paid.save();
  return yes;
};

/** The findings on the pictures read, and nothing else the reader wrote:
 * no transcript, licence line or screen id. */
export const findingsOf = (pictures, ids = []) => [...new Set(pictures
  .flatMap((p) => p.faults ?? []))].map((f) => ids
  .reduce((s, id) => s.split(id).join('the screen'), String(f))).join('. ');

/** The pictures a ruling can put in use: one with a fault no ruling lifts
 * is never used, so its findings are not asked about; all where none. */
const usable = (pictures) => {
  const free = pictures.filter((p) => p.faults && !p.held?.length);
  return free.length ? free : pictures;
};

/** `first`: the picture the talk is about, one that arrived and was read.
 * `remake(more)` buys and reads a further one, or answers null once none
 * may be bought; `handed` reads one put in by hand. Ends with
 * `paid.verdict` where a manager ruled. */
export function talkCard(card, k, paid, first, ask, remake, handed) {
  const at = path.join(k.out, `talks-${card.id}.json`);
  const store = talksAt(at);
  const home = { file: at, job: k.job };
  atHome(store.talks, home);
  const mine = () => fitting(paid, k.drawn);
  const room = () => mayBuy(paid, k.drawn, [k.talks]);
  // a picture bought before a stop, which the talk has not yet heard
  const unheard = (t) => mine().slice(mine().indexOf(first) + 1)
    .find((p) => p.faults && !t.turns.some((x) => x.text === p.prompt));
  let fresh = null;
  const seats = doorSeats(ask, RULE);
  const nth = paid.round > 1 ? `#${paid.round}` : '';
  return settle(store.talks, { id: `${k.job}/card-preview-${card.id}${nth}`,
    channel: 'card-preview', opener: READER, answerer: MAKER,
    save: store.save, about: first.said,
    material: () => JSON.stringify(fresh ?? first),
    fact: `held to the records: ${first.faults.join('; ')}`,
    // a ruled picture is remade only while a paid take is left, never
    // more; after that a new one is handed in by hand, and waited for
    act: checked(onNewWork(() => mine().length, async (order) => {
      const last = mine().filter((p) => p.file).at(-1);
      if (!room()) {
        // the talk's row is the card's one row; a release of it is a
        // release like any other, and buys one more paid take
        home.reason = 'No paid try is left, so no new picture was made'
          + `${refusedToo(paid)}. ${wayIn(k.out, card)}. Or release this `
          + 'with your words for one more paid take';
        // the maker hears a ruling once, though nothing more is bought
        if (paid.told !== (paid.round ?? 1)) {
          await wordOf(ask, MAKER, `${overruled(order)} No take is left and `
            + 'none is bought.', refusedWork(paid, last));
          paid.told = paid.round ?? 1;
          paid.save();
        }
        return await handed() ? 'A picture was handed in.' : LATER;
      }
      const { text } = await wordOf(ask, MAKER, overruled(order),
        refusedWork(paid, last));
      if (await remake([`Ruling to follow: ${order}`, text])) {
        delete paid.verdict;
        paid.save();
      }
      return text;
    }), checkOf(ask, k, paid)),
    again: async (words, t) => {
      fresh = unheard(t) ?? await remake();
      if (fresh) return fresh.prompt;
      return askOrSilent(t, t.to,
        async () => (await wordOf(ask, MAKER, spent(words))).text,
        (x) => x?.trim() || undefined, store.save);
    },
    read: async (t, answer) => {
      // after a restart the answer still names the picture it came with
      const got = fresh ?? mine().slice(mine().indexOf(first) + 1)
        .findLast((p) => p.faults && p.prompt === answer);
      fresh = null;
      // a picture it faults is its no; a clean one needs its own yes
      if (got?.faults.length) {
        return { settled: false, words: got.said, json: true };
      }
      const own = await askOrSilent(t, t.asker, async () => (await wordOf(
        ask, READER, `${FORM.confirm}\n${dataOf({ answer,
          ...(got && { reading: got.said }) })}`)).text, readable,
      store.save);
      // words are no picture: with none made, a yes to them ends nothing
      return got || own === LATER ? own
        : { settled: false, words: own.words };
    }, have: seats.have,
    lift: (t, o) => seats.lift(t, { ...o,
      review: findingsOf(usable(mine()), k.ids) }),
    rule: async (t) => {
      const reply = await seats.rule(t);
      const ruled = ruleOf(reply);
      if (ruled) {
        paid.verdict = { ...ruled, readPrint: k.readPrint,
          on: mine().map((p) => p.print) };
        paid.save();
      }
      return reply;
    } });
}
