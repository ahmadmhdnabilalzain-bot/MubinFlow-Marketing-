// One seat question and its checked JSON answer. The answer is cached
// (work-cache.mjs); a held review keeps the draft, so the draft is
// never paid for twice; a repair names every fault at once and shows the
// seat its own answer. What stays refused is kept beside the order.
import { withActions } from '../actions.mjs';
import { jsonOf } from './design.mjs';

const ROUNDS = 3;

/** `unit`: { unit, task, check(json), files }. `ask(call)` is the loop
 * call: ({ task, unit, files, draft }) -> { content, draft, held,
 * costUsd, record }. Returns { json, held, faults, cost, record }. */
export async function seatDesign(unit, { ask, cache }) {
  let task = unit.task;
  let cost = 0;
  let last = { json: null, faults: ['no answer'] };
  const asked = [];
  const refused = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    asked.push(task);
    const have = cache.read(unit.unit, task);
    let said = have.content ? { content: have.content } : null;
    if (!said) {
      // kept the moment it arrives: a review that then fails never loses it
      const onDraft = (draft) => cache.write(unit.unit, task, { draft });
      said = await withActions({ pieceId: unit.unit }, () => ask({ task,
        unit: unit.unit, files: unit.files ?? [], draft: have.draft,
        onDraft }));
      cost += said.costUsd ?? 0;
      cache.write(unit.unit, task, { draft: said.draft ?? said.content,
        ...(said.held ? {} : { content: said.content }) });
    }
    const json = jsonOf(said.held ? said.draft : said.content);
    const faults = unit.check(json);
    const answer = said.held ? said.draft : said.content;
    last = { json, faults, held: Boolean(said.held), record: said.record };
    // while the review is held nothing is repaired: nothing is final
    if (said.held || !faults.length) break;
    task = `${unit.task}\n\nYour answer was refused: ${faults.join('; ')}. `
      + 'Change only what that names and answer with the whole corrected '
      + `JSON. Your answer was:\n${answer}`;
    refused.push({ faults, answer });
  }
  // a refused answer is not replayed: a rerun would be stuck with it
  if (!last.held && last.faults.length) {
    for (const t of asked) cache.drop(unit.unit, t);
    cache.note(`refused-${unit.unit}`, refused);
  }
  return { ...last, cost };
}
