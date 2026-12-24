// The guides the site's opening cannot be made without (the lead's
// ruling on the round's rule check): the website guide on every making,
// planning and judging call, and on the plan of each of its pictures the
// maker's guide too. The sector bar (any-site and the sector's study,
// whole) has its own door: sector-bar-door.mjs.
import { baseOf } from './action-steps.mjs';

const DIR = 'skills/website-guide';
export const SITE_GUIDE = ['owner-guide.md', 'owner-guide-2.md',
  'minimum-bar.md', 'concept-lessons.md'].map((f) => `${DIR}/${f}`);
const NANO = 'docs/benchmarks/makers/picture-nano-banana-3.md';

const SITE_STEP = new RegExp('^(website-(concept|design|visuals|motion|'
  + 'build)(-.*)?|concept-(new|judge|cards)|cards?-preview)$');
const onSite = (step) => SITE_STEP.test(baseOf(step ?? '') ?? '')
  && !/^website-motion/.test(step);

const short = (need, guides) => {
  // a craft row names its files as sections
  const has = new Set((guides?.opened ?? []).flatMap((o) => [o.file,
    ...(o.sections ?? [])]));
  return need.filter((f) => !has.has(f));
};

/** Why a site call may not be paid for, or null. `guides`: the pool
 * record's guide list of the call. */
export function openingProblem(step, guides) {
  // a clean step opens the clean pool instead (clean-door.mjs)
  if (!onSite(step) || guides?.clean) return null;
  const lack = short(SITE_GUIDE, guides);
  return lack.length ? `${step}: the call carries no guide list with `
    + lack.join(', ') : null;
}

/** Why a site picture may not be rendered from plan `planId`, or null. */
export function openingPlanProblem(step, model, planId, lines) {
  if (!onSite(step)) return null;
  const plan = lines.find((l) => l.callId === planId && l.outcome === 'ok');
  const need = [...(plan?.pool?.guides?.clean ? [] : SITE_GUIDE),
    ...(/nano.?banana/i.test(model) ? [NANO]
    : [])];
  const lack = short(need, plan?.pool?.guides);
  return lack.length ? `${step}: its plan call ${planId} did not open `
    + lack.join(', ') : null;
}
