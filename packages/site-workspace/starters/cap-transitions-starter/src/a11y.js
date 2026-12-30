// Route announcements, focus reset and title for client-side routers.
// Cross-document navigation gets all of this from the browser.
let region;

function liveRegion() {
  if (region) return region;
  region = document.createElement('div');
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.className = 'sr-only';
  document.body.append(region);
  return region;
}

/** Say the new page name once, after the new content is in place. */
export function announce(title) {
  const el = liveRegion();
  el.textContent = '';
  // A new text node on the next frame makes screen readers re-read it.
  requestAnimationFrame(() => { el.textContent = `${title}, page loaded`; });
}

/** Move focus to the main landmark so keyboard users start at the top. */
export function resetFocus() {
  const main = document.getElementById('main');
  if (!main) return;
  main.focus({ preventScroll: true });
}

/** Reflect the current page in the nav for sighted and AT users. */
export function markCurrent(pathname, routeForPath) {
  const key = routeForPath(pathname).key;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
