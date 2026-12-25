// The website motion step's writer calls (the 3D scene and the film
// script) through the one generation loop (LEDGER 4ty): the web-developer
// seat drafts with its guides, is reviewed, and mends.
import { claudeAsk } from './claude-ask.mjs';
import { generateWith, HELD_NOTE } from './gen-loop-ports.mjs';
import { orderContext } from './order-context.mjs';
import { withUsage } from './usage.mjs';

const ACTIONS = ['motion-script'];
const ROLE = 'web-developer';

/** The call with the order it is made for (4px), told once. */
function withOrderTold(ctx, c) {
  const told = orderContext(ctx.order);
  return c.task.includes(told) ? c
    : { ...c, task: `${c.task}\n\n${told}` };
}

/** One call of the motion step's seat: this job's, metered and capped.
 * The model road (motion-model.mjs) runs its own loop over it. */
export const motionSeat = (ctx, deps, actions) => (c) => withUsage({
  actions, job: ctx.jobNumber, step: `website-motion-${c.step}`,
  role: ROLE, service: 'website', root: deps.jobsRoot,
  spend: ctx.order.spend }, () => (deps.ask ?? claudeAsk)(
  withOrderTold(ctx, c)));

/** ask({ task }) → { text, costUsd }. Throws while the review is held:
 * a draft alone is never used. */
export const motionAsk = (ctx, deps) => {
  let n = 0;
  return async (q) => {
    n += 1;
    const call = motionSeat(ctx, deps, ACTIONS);
    const r = await generateWith({ actions: ACTIONS,
      id: `${ctx.jobNumber}:website-motion:${n}`, kind: 'website',
      service: 'website', task: q.task }, call, { config: deps.loop,
      folder: { job: ctx.jobNumber, root: deps.jobsRoot } });
    if (r.held) throw new Error(`${HELD_NOTE}: the draft is not final`);
    return { text: r.content, costUsd: r.costUsd };
  };
};
