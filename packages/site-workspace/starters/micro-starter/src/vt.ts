// View Transitions helper. Falls back to a plain update when the API
// or transition types are missing, so state always changes.
const hasTypes = () => typeof ViewTransition !== 'undefined'
  && 'types' in ViewTransition.prototype;

type Start = (arg: unknown) => ViewTransition;

export async function transition(
  update: () => void | Promise<void>,
  types: string[] = [],
): Promise<void> {
  if (!document.startViewTransition) { await update(); return; }
  const start = document.startViewTransition.bind(document) as Start;
  const run = hasTypes() ? start({ update, types }) : start(update);
  try { await run.finished; } catch { /* skipped: state is set */ }
}

// Names last for one transition only; clear them afterwards.
export function nameThem(pairs: Array<[HTMLElement, string]>): void {
  for (const [el, name] of pairs) el.style.viewTransitionName = name;
}

export function clearNames(els: Iterable<HTMLElement>): void {
  for (const el of els) el.style.viewTransitionName = '';
}
