// The takes of a leading picture, judged beside the studies its direction
// opened (LEDGER 5ck): would this stand among them, what is ordinary, is
// anything visibly machine made. Clean but ordinary is refused, with what
// to change. A take is never judged without the studies beside it.
import { directionShapeFaults, studies } from './picture-direction-check.mjs';
import { directionBlock, MODEL } from './picture-direction.mjs';
import { gated } from './studies-choice.mjs';

const SYSTEM = 'You are the creative director of a UAE marketing agency. '
  + 'You judge takes of one picture against the studied work, strictly: '
  + 'clean but ordinary does not pass. Answer with JSON alone.';

const task = (direction, takes) => 'Judge each take, one picture file '
  + 'each, against the studies and the direction below. For each: would it '
  + 'stand among the studied work (stands true or false); what in it is '
  + 'ordinary ("ordinary", empty only when nothing is); what is visibly '
  + 'machine made ("machine", empty only when nothing is); and what to '
  + 'change ("change"). "differ" is false when the takes hold the same '
  + 'idea. Answer {"differ":true,"takes":[{"id":"...","stands":true,'
  + '"ordinary":"","machine":"","change":""}]}\nTakes, in the order of '
  + `their files: ${takes.map((t) => `${t.id} (${t.idea})`).join('; ')}`
  + `\n\n${directionBlock(direction)}`;

function faults(said, takes, leading) {
  const rows = new Map((Array.isArray(said?.takes) ? said.takes : [])
    .map((r) => [r?.id, r]));
  const out = takes.filter((t) => typeof rows.get(t.id)?.stands
    !== 'boolean').map((t) => `no verdict on take ${t.id}`);
  for (const t of takes) {
    const r = rows.get(t.id);
    const passes = r?.stands && !r.ordinary && !r.machine;
    if (r && !passes && !String(r.change ?? '').trim()) {
      out.push(`take ${t.id} is refused: say what to change`);
    }
  }
  if (leading && typeof said?.differ !== 'boolean') {
    out.push('say whether the takes differ in idea');
  }
  return out;
}

/** `takes`: [{ id, idea, name, bytes }]; `ask({ system, task, model,
 * files })` answers { text }. Returns { passed: [ids], refused:
 * [{ id, ordinary, machine, change }] }; throws when the takes may not be
 * judged: no studies beside them, or a leading picture short of two. */
export async function judgeTakes({ ask, direction, takes, about,
  model = MODEL }) {
  const bad = directionShapeFaults(direction, studies());
  if (bad.length) {
    throw new Error(`a take is not judged without its studies beside it: ${
      bad.join('; ')}`);
  }
  if (takes.length < (direction.leading ? 2 : 1)) {
    throw new Error('a leading picture is judged from two takes or more');
  }
  const files = takes.map((t) => ({ name: t.name, bytes: t.bytes }));
  const said = await gated(async (_n, m, sent) => (await ask({
    system: SYSTEM, task: sent, model: m, files, director: true })).text,
  'takes', model, `${task(direction, takes)}${about
    ? `\n\nWhat the picture is for:\n${about}` : ''}`, (x) => faults(x, takes,
    direction.leading));
  const same = direction.leading && !said.differ;
  const rows = new Map(said.takes.map((r) => [r.id, r]));
  const passed = [];
  const refused = [];
  for (const t of takes) {
    const r = rows.get(t.id);
    if (!same && r.stands && !r.ordinary && !r.machine) passed.push(t.id);
    else {
      refused.push({ id: t.id, ordinary: r.ordinary, machine: r.machine,
        change: same ? 'the takes hold one idea: give another idea'
          : r.change });
    }
  }
  return { passed, refused };
}
