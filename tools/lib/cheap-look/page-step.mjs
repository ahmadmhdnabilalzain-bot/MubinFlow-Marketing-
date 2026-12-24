// The cheap-look block's steps in a page build (website-build-maker.mjs).
import { eyePage, PAID_LIMIT, qaWithLook, THINK_ANEW } from './gate.mjs';
import { siteQaFaults } from '../site-qa.mjs';

/** The build's QA gate with the [code] checks beside it. */
export const qaGateOf = (deps) => deps.qa
  ?? ((f, o) => qaWithLook(f, o, siteQaFaults));

/** A reviewer that did not make it looks at each clean page; after two
 * paid makes that broke a line, `stop` says no third is made. */
export function pageLooker(deps, asked) {
  let broke = 0;
  return async (file) => {
    const eye = await (deps.eye ?? eyePage)(file, { ask: deps.eyeAsk
      ?? asked, model: deps.eyeModel });
    const cost = eye.costUsd ?? 0;
    if (eye.ok) return { cost, faults: [], stop: false };
    broke += 1;
    const stop = broke >= PAID_LIMIT;
    return { cost, faults: stop ? [...eye.faults, THINK_ANEW] : eye.faults,
      stop };
  };
}
