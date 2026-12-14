// View Transitions helper. Falls back to a plain update when the
// API or transition types are missing, so state always changes.
import { reduced } from './motion.js';

const hasTypes = () => typeof ViewTransition !== 'undefined'
  && 'types' in ViewTransition.prototype;

// Run update() inside a view transition. Returns the transition's
// finished promise (resolved at once when unsupported).
export async function transition(update, types = []) {
  if (!document.startViewTransition) {
    await update();
    return;
  }
  const run = hasTypes()
    ? document.startViewTransition({ update, types })
    : document.startViewTransition(update);
  document.documentElement.dataset.vt = types.join(' ');
  try { await run.finished; } catch { /* skipped: state is set */ }
  delete document.documentElement.dataset.vt;
}

// Name elements for the duration of one transition only.
export function nameThem(map) {
  for (const [el, name] of map) el.style.viewTransitionName = name;
}
export function clearNames(els) {
  for (const el of els) el.style.viewTransitionName = '';
}

export { reduced };
