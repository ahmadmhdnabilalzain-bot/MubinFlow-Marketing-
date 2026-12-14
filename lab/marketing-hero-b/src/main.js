// First paint is plain HTML and CSS. Everything heavy loads after it.
const root = document.documentElement;
const bar = document.querySelector('.bar');

function headerTheme() {
  const y = 40;
  let light = false;
  document.querySelectorAll('.band.paper').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) light = true;
  });
  bar.dataset.theme = light ? 'light' : 'dark';
  bar.classList.toggle('solid', scrollY > 24);
}
addEventListener('scroll', headerTheme, { passive: true });
headerTheme();

function boot() {
  if (root.dataset.mode === 'static') return;
  import('./story.js').then((m) => m.start(root.dataset.mode))
    .catch(() => { root.dataset.mode = 'static'; });
}
// A software renderer (mode "lite") starts only when the visitor acts
// or after six seconds, so it never competes with first paint.
function later() {
  if (root.dataset.mode !== 'lite') return setTimeout(boot, 150);
  let done = false;
  const go = () => { if (!done) { done = true; boot(); } };
  ['pointerdown', 'wheel', 'keydown', 'touchstart', 'scroll'].forEach(
    (ev) => addEventListener(ev, go, { once: true, passive: true }));
  setTimeout(go, 6000);
}
if (document.readyState === 'complete') later();
else addEventListener('load', later, { once: true });
