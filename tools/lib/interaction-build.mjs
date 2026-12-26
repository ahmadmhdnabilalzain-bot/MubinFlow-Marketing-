// What the build step takes from the interaction step: the directed plan
// (made first, when the site carries live 3D), its note for the builder,
// the guides of a live scene and the browser check of the built page. A
// site with no live 3D gets nothing and builds as before.
import { interactionFaults } from './interaction-check.mjs';
import { conceptOf } from './concept-of.mjs';
import { hookFaults, hookNote, liveModel } from './interaction-media.mjs';
import { checkWithModules } from './own-module-step.mjs';
import { planNote } from './interaction-plan.mjs';
import { closedNote } from './opening-talk.mjs';
import { trialOf } from './interaction-trial.mjs';
import { interactionStep, needsInteraction }
  from './website-interaction.mjs';

const LIVE = ['live-3d-scene', 'opening-interaction'];
const nothing = (actions) => ({ actions, note: '', files: [],
  check: async () => [] });

/** { actions, note, check, costUsd } or { refusal }. `deps.interaction`
 * and `deps.interact` are a test's stand-ins for the step and the
 * check. A dry build plans nothing: it calls no model. */
export async function openingFor(ctx, deps, actions) {
  if (!deps.live || !needsInteraction(ctx.order)) return nothing(actions);
  const got = await (deps.interaction ?? interactionStep)(ctx, deps);
  if (!got.ok) return { refusal: got };
  const { plan, record } = got;
  const model = await liveModel(ctx, deps, plan,
    conceptOf(ctx.order, deps.read) ?? { id: 'none', centralIdea: '' });
  if (model.refusal) return { refusal: model.refusal };
  const check = deps.interact ?? interactionFaults;
  // a part no one has yet is written by the web developer, then tried
  const tryPage = plan.needsModule?.length
    ? (file, root) => checkWithModules(ctx, { ...deps, interact: check },
      plan, file, root)
    : (file, root) => check(file, plan, { root });
  // then the first movement is filmed and looked at (only a page that
  // passed the check is worth a look)
  const trial = deps.trial ?? trialOf(ctx, deps, plan);
  const judged = async (file, root) => {
    const hook = hookFaults(file, plan);
    if (hook.length) return hook;
    const faults = await tryPage(file, root);
    return faults.length ? faults : trial(file);
  };
  // the note the director signed, never a second one made from the plan
  const signed = closedNote(ctx, openingNote(plan));
  if (signed.why) {
    return { refusal: { ok: false, code: 'failed', message: signed.why } };
  }
  return { actions: [...actions, ...LIVE], files: model.files, trial,
    note: signed.note + model.note,
    costUsd: costOf(record) + model.costUsd,
    check: judged };
}

/** The one opening note, for the design and the build: every fact the
 * plan carries for them, so the director signs it once. */
const openingNote = (plan) => planNote(plan) + hookNote(plan);

/** The design carries that note: { note, costUsd } or
 * { refusal }. The plan is made once and the build reuses it. */
export async function openingForDesign(ctx, deps) {
  if (!deps.live || !needsInteraction(ctx.order)) {
    return { note: '', costUsd: 0 };
  }
  const got = await (deps.interaction ?? interactionStep)(ctx, deps);
  if (!got.ok) return { refusal: got };
  return { costUsd: costOf(got.record), note: openingNote(got.plan) };
}

const costOf = (record) => (record?.calls ?? [])
  .reduce((n, c) => n + (c.costUsd ?? 0), 0);

/** The plan's calls are part of what the build cost. */
export function withPlanCost(opening, made) {
  if (!opening.costUsd || !made?.records) return made;
  const [first, ...rest] = made.records;
  return { ...made, cost: (made.cost ?? 0) + opening.costUsd, records: [
    { ...first, costUsd: (first.costUsd ?? 0) + opening.costUsd }, ...rest] };
}
