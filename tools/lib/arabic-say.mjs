// The live seats of an arabic-pass talk: each its own Claude seat with
// its own pack, metered under the job like the gate's seats.
import fs from 'node:fs';
import { TALK_FORM } from './gen-loop-talk.mjs';

const root = new URL('../../', import.meta.url).pathname;

/** `o`: { job, jobsRoot, service, order?, step }. */
export const liveSay = (o) => async (role, move, task) => {
  const g = await import('../../packages/arabic-gate/src/index.ts');
  const runtime = JSON.parse(fs.readFileSync(`${root}org/runtime.json`,
    'utf8'));
  const model = move === 'rule' ? g.marketingRulerModel(runtime)
    : g.marketingRuntimeSeats(runtime).editor;
  const seat = g.marketingClaudeSeat(role, { repo: root, role, ...o,
    step: `${o.step}-${move}` }, model);
  return seat.ask(move === 'rule' || move === 'have'
    ? `${TALK_FORM[move]}\n\n${task}` : task);
};
