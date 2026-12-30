// What the website documents' talks share (org/talk-channels.json,
// site-return and site-legal): each seat's own call, the ruling of the
// manager above both, and the record on the order file.
import { liftSeat } from './talk-seats.mjs';
import { seatRepaired } from './site-seat.mjs';
import { atHome } from './talk-home.mjs';
import { RULE_ASK, HAVE_ASK, talkProblems } from './talks.mjs';
import { holds } from './talk-say.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const text = (v) => typeof v === 'string' && v.trim() !== '';

/** The talks of the order, and how they are kept after each move. */
export const talksOf = (ctx) => {
  const order = ctx.order ?? ctx;
  return atHome(order.talks ??= [], { on: order, job: ctx.jobNumber });
};

/** Why a document is not filed yet: its talks not confirmed. */
export const siteTalkProblems = (order, artifact) => talkProblems(
  list(order.talks).filter((t) => t.id.startsWith(`${artifact}:`)));

/** One seat's answer, one JSON object holding the named texts. */
export function sayAs(ctx, facts, { role, step, system, task }, keys) {
  return seatRepaired(ctx, { role, step, system, task, facts },
    (a) => keys.filter((k) => !text(a[k])).map((k) =>
      ({ field: k, fault: 'is missing' })));
}

const shown = (t) => (t.turns ?? []).map((x) => `${x.by} (${x.kind}): ${
  x.text}`).join('\n');

const RULE = 'Two seats of a UAE marketing agency did not agree after '
  + 'three rounds. You are the manager above both: decide. ' + RULE_ASK;
const HAVE = 'The manager above you has ruled on a talk you are part of. '
  + HAVE_ASK;

/** `rule` and `have` of a talk, each by its own seat. */
export const managerOf = (ctx, facts) => ({
  rule: async (t) => (await sayAs(ctx, facts, { role: t.ruler,
    step: 'talk-rule', system: RULE, task: shown(t) }, ['words'])),
  have: (who, t) => sayAs(ctx, facts, { role: who,
    step: `talk-have-${who}`, system: HAVE, task: shown(t) },
  ['words']),
  lift: liftSeat(async (seat, task) => JSON.stringify(await sayAs(ctx,
    facts, { role: seat, step: `talk-lift-${seat}`, system: '', task },
    []))),
});

const verdictFaults = (items) => (a) => items.flatMap(({ id }) => {
  const v = list(a.verdicts).find((x) => x?.id === id);
  return typeof v?.settled === 'boolean' && text(v.words) ? []
    : [{ field: 'verdicts', fault: `${id}: say settled or not, in words` }];
});

/** The opener's own verdict on each talk, one call for all that wait.
 * `pending()` lists them; returns `read(talk, answer)` for `settle`. */
export function readerOf(ctx, facts, { system, step }, pending) {
  const known = new Map();
  return async (t, answer) => {
    // the turn count keeps a later round from replaying an earlier answer
    const key = `${t.id}|${t.turns.length}`;
    if (!known.has(key)) {
      const items = pending().filter((x) => x.asker === t.asker)
        .map((x) => ({ id: x.id, turn: x.turns.length, asked: x.question,
          answer: x.id === t.id ? answer : x.answer }));
      const said = await seatRepaired(ctx, { role: t.asker, step, facts,
        system: `${system} Answer one JSON object {"verdicts":[{"id",`
          + '"settled":true|false,"words"}]}. In each entry: '
          + holds('approval', 'change'),
        task: JSON.stringify(items) }, verdictFaults(items));
      for (const i of items) {
        const v = said.verdicts.find((x) => x.id === i.id);
        known.set(`${i.id}|${i.turn}`,
          { settled: v.settled, words: v.words });
      }
    }
    return known.get(key);
  };
}
