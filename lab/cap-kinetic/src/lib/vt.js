// Names are given to the clicked card only, right before the page is
// swapped out (pageswap) and right after the new one is shown
// (pagereveal). Unique names per page are a hard rule of the API.
import { reduced } from './env.js';

const ROLES = { art: '.art', title: '.name', price: '.price' };
const idOf = (url) => new URL(url).searchParams.get('id');

function nameElements(root, on) {
  for (const [role, sel] of Object.entries(ROLES)) {
    const el = root?.querySelector(sel);
    if (el) el.style.viewTransitionName = on ? role : '';
  }
}

/** `find(id)` returns the element that holds .art/.name/.price. */
export function wireTransitions(find) {
  addEventListener('pageswap', (e) => {
    if (!e.viewTransition) return;
    if (reduced) return e.viewTransition.skipTransition();
    const id = idOf(e.activation.entry.url);
    nameElements(find(id), true);
  });
  addEventListener('pagereveal', async (e) => {
    if (!e.viewTransition) return;
    if (reduced) return e.viewTransition.skipTransition();
    const from = navigation.activation?.from;
    const id = idOf(from?.url ?? location.href) ?? idOf(location.href);
    const root = find(id);
    nameElements(root, true);
    await e.viewTransition.finished;
    nameElements(root, false);
  });
}
