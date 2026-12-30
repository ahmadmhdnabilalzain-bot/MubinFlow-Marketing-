// What a held card set asks for afresh (LEDGER 4lc, 4yg). The journal
// replays every answer, so a set held on readable answers would stay
// held for good. The next run therefore marks the refused part's request
// as new, and only that one: the ranking or the reader when they left
// cards unjudged, else each writer's call that had a card refused.
import { MEND } from './card-meaning.mjs';
import { seatsOf } from './concept-cards.mjs';
import { isRuleSystem } from './rule-reader.mjs';
import { FRESH_SYSTEM } from './fresh-eyes.mjs';
import { rankSystem, SHOW } from './concept-select.mjs';
import { unsettled } from './talk-state.mjs';
import { talksOf } from './card-talk-step.mjs';

const NO_ANSWER = /reader gave no answer/;

/** The parts a held record refused: 'ranker', 'reader' or a writer's
 * call as its tag and round ('p', 's2'). */
export function refusedParts(rec) {
  const dropped = [...rec.gateDropped, ...rec.readerDropped,
    ...rec.judgeDropped ?? []];
  if (rec.drafted - dropped.length >= SHOW) return ['ranker'];
  if (rec.readerDropped.some((x) => x.faults.some((f) => NO_ANSWER
    .test(f)))) return ['reader'];
  return [...new Set(dropped.map((x) => /^card-([a-z]\d*)-/
    .exec(x.id)?.[1]).filter(Boolean))];
}

/** How often each part has been asked afresh, this run included.
 * `before`: the set's record on file; the same record gives the same
 * counts, so a stopped run replays what it already paid for. */
export function askedAfresh(before) {
  const asked = { ...before?.asked };
  // a ruled talk still unsettled asks nothing afresh: its ruling stands
  if (before?.status === 'held' && !talksOf(before).some((t) =>
    unsettled(t) && t.turns.some((x) => x.kind === 'ruling'))) {
    for (const p of refusedParts(before)) asked[p] = (asked[p] ?? 0) + 1;
  }
  return asked;
}

/** `journal(ask)` with the refused parts' requests marked new: the mark
 * is part of the journal's key and never reaches the model. */
export function afreshAsk(ask, journal, models, asked) {
  const tags = new Map(seatsOf(models).map((s) => [s.lens, s.tag]));
  const calls = new Map();
  const partOf = (q) => {
    // the rule read and a card's correction are their own parts: neither
    // is a writer's first call, and both replay as they are
    if (isRuleSystem(q.system)) return 'rules';
    // a ruled rework is its card's own part: a release asks it again
    if (MEND.test(q.task)) {
      // the set's own card talk words the order one way, a rule read's another
      const id = /Ruling to follow|The manager ruled:/.test(q.task)
        && /"id":\s*"(card-[\w-]+)"/.exec(q.task)?.[1];
      return id ? `rework:${id}` : 'mend';
    }
    if (q.system === FRESH_SYSTEM) return 'reader';
    if (q.system === rankSystem) return 'ranker';
    const tag = tags.get(/Your lens: ([\w-]+)\./.exec(q.system)?.[1]);
    const round = (calls.get(tag) ?? 0) + 1;
    calls.set(tag, round);
    return `${tag}${round > 1 ? round : ''}`;
  };
  const kept = journal(({ afresh, ...q }) => ask(q));
  return (q) => {
    const n = asked[partOf(q)];
    return kept(n ? { ...q, afresh: n } : q);
  };
}
