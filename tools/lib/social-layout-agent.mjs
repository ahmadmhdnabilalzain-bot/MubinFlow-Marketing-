// The design agent's calls. The first layout of a piece is a generation
// (LEDGER 4ty): it runs the loop, so while the review is held (4ts) it
// stops unless the owner's one-use lift names this step (4yv). A repair
// follows the renderer's own words and is a plain seat call, as the
// writer's repairs are.
import { actionContext } from './actions.mjs';
import { generateWith } from './gen-loop-ports.mjs';
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { ReviewHeld } from './social-loop.mjs';
import { RULES } from './social-layout-brief.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['carousel', 'colour-type', 'headline-hook'];
// a post is not sent the carousel's guides
const actionsFor = (kinds) => kinds && !kinds.includes('carousel')
  ? ACTIONS.filter((a) => a !== 'carousel') : ACTIONS;

export function designerAgent(ask, { config, id = 'social', folder } = {}) {
  return async ({ task, files = [], first }) => {
    const full = `${RULES}\n\n${task}`;
    if (!first) return (await ask({ work: 'design-deliverable',
      model: loopModels(config
      ?? loopConfig()).draft, system: '', task: full, files,
    step: 'adjust' })).text;
    const r = await generateWith({
      actions: actionsFor(actionContext().pieces),
      id: `${id}:layout`, kind: 'social',
      service: 'social', seat: 'graphic-designer',
      liftStep: 'social-design', files, task: full }, ask, { config, folder });
    if (r.held) throw new ReviewHeld(r.record);
    return r.content;
  };
}
