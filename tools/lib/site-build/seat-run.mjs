// One seat question and its checked JSON answer. The answer is cached
// (work-cache.mjs); a held review keeps the draft, so the draft is
// never paid for twice; one repair names every fault at once.
import { jsonOf } from './design.mjs';

/** `unit`: { unit, task, check(json), files }. `ask(call)` is the loop
 * call: ({ task, unit, files, draft }) -> { content, draft, held,
 * costUsd, record }. Returns { json, held, faults, cost, record }. */
export async function seatDesign(unit, { ask, cache }) {
  let task = unit.task;
  let cost = 0;
  let last = { json: null, faults: ['no answer'] };
  const asked = [];
  for (let round = 0; round < 2; round += 1) {
    asked.push(task);
    const have = cache.read(unit.unit, task);
    let said = have.content ? { content: have.content } : null;
    if (!said) {
      said = await ask({ task, unit: unit.unit, files: unit.files ?? [],
        draft: have.draft });
      cost += said.costUsd ?? 0;
      cache.write(unit.unit, task, { draft: said.draft ?? said.content,
        ...(said.held ? {} : { content: said.content }) });
    }
    const json = jsonOf(said.held ? said.draft : said.content);
    const faults = unit.check(json);
    last = { json, faults, held: Boolean(said.held), record: said.record };
    // while the review is held nothing is repaired: nothing is final
    if (said.held || !faults.length) break;
    task = `${unit.task}\n\nYour answer was refused: ${faults.join('; ')}. `
      + 'Answer with the whole corrected JSON.';
  }
  // a refused answer is not replayed: a rerun would be stuck with it
  if (!last.held && last.faults.length) {
    for (const t of asked) cache.drop(unit.unit, t);
  }
  return { ...last, cost };
}
