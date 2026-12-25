// A real order never goes on with the weaker search in silence (owner:
// rules are applied by meaning). A making or reviewing step stops with
// a plain reason when a stage of the search cannot run; any other step
// keeps the fallback warning on its record, and the pool proof lists it.
import { searchHealth } from './search-health.mjs';

/** The step kinds that make or review a document. */
export const STRICT_STEPS = ['start', 'submit', 'sign-off'];
export const SETUP = 'run npm run search:setup';

/** "" when every stage ran in full, or what ran weaker and why. */
export function degradation(dense, rerank) {
  return [dense, rerank].filter((s) => s && (!s.used || s.warning))
    .map((s) => s.warning).join('; ');
}

/** "" when this machine can search in full, or why not. Loads no model,
 * so it costs nothing before a run; a model that fails to load is caught
 * by the search itself. */
export function searchBlock(root, o = {}) {
  let h;
  try { h = searchHealth(root, { models: () => '', ...o }); } catch (e) {
    return `${e instanceof Error ? e.message : e}; ${SETUP}`;
  }
  return h.ok ? '' : `${h.note}; ${SETUP}`;
}
