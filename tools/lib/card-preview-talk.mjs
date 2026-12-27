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
import { heldOf, TRIES } from './card-preview-paid.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { ruledText } from './talk-state.mjs';
import { LATER } from './live-only.mjs';
import { ruleOf } from './talks.mjs';
import { settle } from './talks.mjs';
import { holds } from './talk-say.mjs';

export const READER = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULE = ' "stands" true: the better of the two pictures is used, '
  + 'save that a picture with a fault no ruling lifts stays held; false: '
  + 'the card is held. No third picture is bought.';

const facts = (paid) => paid.pictures.map((p, n) => {
  const held = p.faults && heldOf(p);
  return `picture ${n + 1}: ${(p.faults ?? []).join('; ') || 'not read'}${
    held?.length ? ` (no ruling lifts, so it stays held: ${
      held.join('; ')})` : ''}`;
}).join(' | ');
const spent = (words) => `The reader holds: ${words}\nEvent: both paid `
  + `pictures are made and no third is bought. ${holds('answer')}`;
const overruled = (order) => 'The manager ruled that the picture cannot '
  + `stay: ${order}\n${holds('answer')}`;

/** An empty answer is asked once more; a second stops the talk. The
 * check's faults go beside each task. */
const door = (card, paid, d) => async (q) => {
  const task = `${q.task}\n\nEvent: held to the records: ${facts(paid)}`;
  const ask = () => d.ask({ ...q, task, step: 'review', card: card.id });
  const first = await ask();
  return first.text?.trim() ? first : ask();
};

/** One seat's own answer to `task`. */
async function wordOf(ask, agent, task) {
  const { model, system } = await agentSeat(agent);
  return ask({ channel: 'card-preview', agent, model, system, task });
}

/** Where a new picture is handed in once no paid take is left. */
export const handIn = (out, card) => path.join(out,
  `${card.id}-handed.png`);
const wayIn = (out, card) => 'No paid take is left: hand a new picture in '
  + `as ${handIn(out, card)}; the next run reads and judges it`;

/** The ruled picture: the reader's yes on its own bytes and the ruling;
 * a fault it reads on the picture is its no. */
const checkOf = (ask, out, paid) => async (t) => {
  const p = paid.pictures.findLast((x) => x.file);
  if (p.faults?.length) return false;
  const { model, system } = await agentSeat(READER);
  const yes = await askerCheck(t, async (task) => (await ask({
    channel: 'card-preview', agent: READER, model, system, task,
    files: [{ name: p.file, bytes: fs.readFileSync(path.join(out,
      p.file)) }] })).text, { work: p.file, ruling: ruledText(t),
    reading: p.said });
  if (yes && p.handed) p.judged = true;
  paid.save();
  return yes;
};

/** `remake(more)` buys and reads the second picture, or answers null once
 * both are bought. Ends with `paid.verdict` where a manager ruled. */
export function talkCard(card, k, paid, d, remake, handed) {
  const at = path.join(k.out, `talks-${card.id}.json`);
  const store = talksAt(at);
  const home = { file: at, job: k.job };
  atHome(store.talks, home);
  const ask = door(card, paid, d);
  const [first] = paid.pictures;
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
    act: checked(onNewWork(() => paid.pictures.length, async (order) => {
      if (paid.pictures.length >= TRIES) {
        home.reason = wayIn(k.out, card);
        // the maker hears a ruling once, though nothing more is bought
        if (paid.told !== (paid.round ?? 1)) {
          await wordOf(ask, MAKER, `${overruled(order)} No take is left and `
            + 'none is bought.');
          paid.told = paid.round ?? 1;
          paid.save();
        }
        return await handed() ? 'A picture was handed in.' : LATER;
      }
      const { text } = await wordOf(ask, MAKER, overruled(order));
      if (await remake([`Ruling to follow: ${order}`, text])) {
        delete paid.verdict;
        paid.save();
      }
      return text;
    }), checkOf(ask, k.out, paid)),
    again: async (words) => {
      fresh = await remake();
      if (fresh) return fresh.prompt;
      return (await wordOf(ask, MAKER, spent(words))).text;
    },
    read: async (t, answer) => {
      const got = fresh;
      fresh = null;
      // a picture it faults is its no; a clean one needs its own yes
      if (got?.faults.length) {
        return { settled: false, words: got.said, json: true };
      }
      return verdictOf((await wordOf(ask, READER, `${FORM.confirm}\n${
        dataOf({ answer, ...(got && { reading: got.said }) })}`)).text);
    }, have: seats.have,
    rule: async (t) => {
      const reply = await seats.rule(t);
      const ruled = ruleOf(reply);
      if (ruled) {
        paid.verdict = { ...ruled, on: paid.pictures.map((p) => p.print) };
        paid.save();
      }
      return reply;
    } });
}
