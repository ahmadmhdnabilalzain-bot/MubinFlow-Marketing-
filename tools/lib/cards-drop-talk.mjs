// The cards-drop talk (org/talk-channels.json): the reader or the ranker
// dropped cards, and their writer agrees or objects in its own words. The
// dropper confirms an agreement, or takes the drop back, or holds it; held
// for three rounds, the manager above both rules whether the drop stands.
import { keptRefused } from './lift-gate.mjs';
import { FRESH_SYSTEM } from './fresh-eyes.mjs';
import { dataOf } from './talk-say.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { doorSeats } from './talk-seats.mjs';
import { HAVE_ASK, haveOf, settle } from './talks.mjs';
import { withUsage } from './usage.mjs';
import { holds } from './talk-say.mjs';

export const READER = 'quality-reviewer';
export const RANKER = 'graphic-designer';

/** The dropper's own seat: the model and instructions it dropped with. */
const SEATS = {
  [READER]: (m) => ({ model: m.sonnet, system: FRESH_SYSTEM }),
  [RANKER]: (m) => ({ model: m.cd, system: 'You ranked concept cards.' }),
};

const AGREE_ASK = 'Answer one JSON object: {"agrees": true or false, '
  + `"words": "your own words"}. ${holds('approval', 'change')}`;
const RULING = ' stands true: the drop stands and the cards stay out; '
  + 'stands false: they go back among the candidates, and that return is '
  + 'the act.';
const TAKEN_BACK = 'The drop is taken back: the cards go back among the '
  + 'candidates.';

const answerAsk = (held, drops) => 'Your cards below were dropped. The '
  + `one who dropped them holds: ${held}\nSay whether you agree with the `
  + `drop. ${AGREE_ASK}\n\n${dataOf({ drops })}`;
/** How the dropper's read of the writer's answer begins. */
export const DROP_READ = 'The writer ';
const readAsk = (answer, agrees) => `${agrees
  ? 'The writer agrees with your drop. confirmed true: you have that '
    + 'answer and the drop stands.'
  : 'The writer objects to your drop. confirmed true: you accept the '
    + 'objection and take the drop back; false: you hold the drop, and say '
    + 'why.'} ${HAVE_ASK}\n\n${dataOf({ answer })}`;

/** Whether the writer's own reply agrees; null where it does not say. */
export function agreeOf(text) {
  try {
    const o = JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);
    return typeof o.agrees === 'boolean' && String(o.words ?? '').trim()
      ? o.agrees : null;
  } catch { return null; }
}

const metered = (d) => (role, q) => withUsage({ job: d.job,
  step: 'concept-talk', role, service: 'website', root: d.jobsRoot },
() => d.ask({ channel: 'cards-drop', ...q, step: 'review' }));

/** An answer `ok` cannot read is asked once more; a second stops. */
const sayer = (d) => async (role, seat, task, ok) => {
  for (let n = 0; n < 2; n += 1) {
    const got = await metered(d)(role, { ...seat, task });
    if (ok(got.text)) return got;
  }
  throw new Error(`talk: ${role} gave no readable answer; the talk is kept`);
};

const byLens = (drops) => drops.reduce((m, x) => m.set(x.draft.lens,
  [...m.get(x.draft.lens) ?? [], x]), new Map());

/** One dropper's talk with one writer about `mine`, run to its end. */
function talkOn(d, { id, dropper, writer, mine }, talks) {
  const say = sayer(d);
  const drops = mine.map((x) => ({ headline: x.draft.headline,
    said: x.said }));
  const own = { model: writer.model, system: writer.system };
  const seats = doorSeats(({ agent, ...q }) => metered(d)(agent, q), RULING);
  return settle(talks, { id, channel: 'cards-drop', opener: dropper,
    answerer: writer.role, about: JSON.stringify(drops.map((x) => x.said)),
    material: () => JSON.stringify(drops),
    fact: mine.flatMap((x) => x.faults).join('; '),
    again: async (held) => (await say(writer.role, own,
      answerAsk(held, drops), (t) => agreeOf(t) !== null)).text,
    read: async (t, answer) => {
      const reply = haveOf((await say(dropper, SEATS[dropper](d.models),
        readAsk(answer, agreeOf(answer)), (x) => haveOf(x).words)).text);
      return { settled: reply.confirmed, words: reply.words };
    },
    rule: seats.rule, have: seats.have, lift: seats.lift, liftsOn: false,
    // the drop does not stand: the writer is told, and the cards come back
    act: checked(Object.assign(async (order) => ({ event: TAKEN_BACK,
      words: (await say(writer.role, own, answerAsk('The manager ruled that '
        + `the drop does not stand: ${order}`, drops),
      (t) => agreeOf(t) !== null)).text }), { counted: true, free: true }),
    (t, said) => askerCheck(t, async (task) => (await say(dropper,
      SEATS[dropper](d.models), task, (x) => String(x).trim())).text,
    { work: { back: drops }, said })) });
}

/** True where the drop was taken back: ruled not to stand, or given up
 * by the dropper to an objecting writer. */
function overturned(t) {
  if (t?.state !== 'confirmed') return false;
  // inverted: "does not stand" lifts the drop, and it lifts nothing
  if (typeof t.stands === 'boolean') {
    return !t.stands && !keptRefused(t, undefined, true);
  }
  return agreeOf(t.turns.findLast((x) => x.kind === 'answer')?.text)
    === false;
}

/** One talk for each dropper and writer of these drops. `lists`:
 * [[dropper, dropped cards]]; `writerOf(card)` its seat. Resolves with
 * the ids of the cards whose drop was taken back. */
export async function answerDrops(lists, round, d, writerOf, talks) {
  const back = new Set();
  for (const [dropper, dropped] of lists) {
    for (const [lens, mine] of byLens(dropped)) {
      const id = `${d.job}/drops-${round}-${lens}-${dropper}`;
      const t = await talkOn(d, { id, dropper,
        writer: writerOf(mine[0].draft), mine }, talks);
      if (overturned(t)) for (const x of mine) back.add(x.id);
    }
  }
  return back;
}
