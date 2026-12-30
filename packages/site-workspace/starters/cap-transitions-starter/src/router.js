// A small client router: fetch the next page, swap only <main> inside
// a View Transition. Canvas, header and audio sit outside, so they stay.
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const parser = new DOMParser();

/** @param {{onStart?, onLeave?, onEnter?, onDone?}} hooks
 * onStart(url, popping) runs at once; onLeave(oldMain) is awaited;
 * onEnter(newMain) runs after the swap; onDone(url, popping) last. */
export function createRouter(hooks = {}) {
  let busy = 0;

  const swap = (doc) => {
    document.title = doc.title;
    const next = document.importNode(doc.querySelector('main'), true);
    document.querySelector('main').replaceWith(next);
    next.focus({ preventScroll: true });
    return next;
  };

  async function go(url, popping) {
    const id = ++busy;
    hooks.onStart?.(url, popping);
    const [res] = await Promise.all([
      fetch(url.href).then((r) => (r.ok ? r.text() : Promise.reject(r))),
      hooks.onLeave?.(document.querySelector('main')),
    ]).catch(() => [null]);
    if (id !== busy) return;
    if (res === null) return void location.assign(url.href);
    const doc = parser.parseFromString(res, 'text/html');
    if (!doc.querySelector('main')) return void location.assign(url.href);
    const update = () => {
      if (!popping) history.pushState(null, '', url.href);
      hooks.onEnter?.(swap(doc));
    };
    const vt = document.startViewTransition;
    if (vt && !reduce()) await vt.call(document, update).finished;
    else update();
    hooks.onDone?.(url, popping);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    if (url.href !== location.href) go(url, false);
  });
  addEventListener('popstate', () => go(new URL(location.href), true));
}
