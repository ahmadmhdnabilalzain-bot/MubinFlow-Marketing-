// The scroll story: Lenis smooth scroll, our own progress-to-state
// keyframes (timeline.js), and the 3D scene reading that state.
import Lenis from 'lenis';
import { TOTAL, evalTracks, makePanels } from './timeline.js';

export async function start(mode) {
  const root = document.documentElement;
  const story = document.getElementById('story');
  const canvas = story.querySelector('.gl');
  const rtl = root.dir === 'rtl';
  const S = { stage: 0, conv: 0, zoom: 0, offX: 1, offY: 1, ok: 0,
    lift: 0, dim: 1 };
  let scene;
  try {
    const { createScene } = await import('./scene/index.js');
    scene = createScene(canvas, S, { mode, rtl });
  } catch (e) {
    root.dataset.mode = 'static'; return;
  }
  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const el = document.querySelector(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
    });
  });
  const panels = makePanels(story);
  const meter = story.querySelector('.meter i');
  wireApprove(S);
  let live = true, last = performance.now(), acc = 0, n = 0, ps = 0;
  new IntersectionObserver(([e]) => { live = e.isIntersecting; })
    .observe(story.querySelector('.pin'));
  function tick(time) {
    requestAnimationFrame(tick);
    const now = performance.now(), dt = (now - last) / 1000; last = now;
    lenis.raf(now);
    if (!live) return;
    const span = story.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, (scrollY - story.offsetTop) / span));
    ps += (p - ps) * (1 - Math.exp(-Math.min(dt, 0.1) * 9));
    evalTracks(ps * TOTAL, S); panels(ps * TOTAL);
    meter.style.transform = `scaleY(${ps.toFixed(3)})`;
    acc += dt * 1000; n++;
    if (n === 40) { scene.adapt(acc / n); acc = 0; n = 0; }
    scene.frame(time / 1000, Math.min(dt, 0.05));
  }
  requestAnimationFrame(tick);
  addEventListener('resize', () => {
    scene.resize();
  });
  scene.frame(0, 0.016);
  requestAnimationFrame(() => story.classList.add('ready'));
  window.__ready = true;
}

function wireApprove(S) {
  const btn = document.querySelector('[data-approve]');
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    btn.setAttribute('aria-pressed', 'true');
    btn.textContent = btn.dataset.done;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 2200);
      S.ok = 1 - (1 - k) ** 2;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
