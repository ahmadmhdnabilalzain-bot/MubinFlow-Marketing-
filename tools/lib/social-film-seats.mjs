// The seats of a story film's script (LEDGER 4zt): the copywriter writes
// it, the creative director reads it, and each call goes under a step of
// its own, so it opens the film-script guides of that work.
import { withPiece } from './action-steps.mjs';
import { generateWith } from './gen-loop-ports.mjs';

// what the script is made and judged by (4zn)
const ACTIONS = ['film-script'];

export function seatsOf({ job, order, piece, withUsage,
  piecewise = (fn) => fn() }) {
  const door = (step, role, fn) => withUsage({ job, step, role, order,
    service: 'social-content' }, () => withPiece(['film'], fn));
  const metered = (step, role, fn) => door(`${piece}-${step}`, role, fn);
  /** `write(task)` of the script, through the generation loop. */
  const write = (ask) => (task) => piecewise(async () => {
    const r = await generateWith({ id: `${job}:${piece}-script`,
      actions: ACTIONS, kind: 'text', service: 'social',
      madeBy: 'gateway', task }, (c) => metered(c.step ?? 'draft',
      c.step === 'review' ? 'creative-director' : 'copywriter',
      () => ask(c)), { folder: { job } });
    if (r.held) throw new Error('review held: the script is not final');
    return String(r.content);
  });
  return { door, metered, write };
}
