import { createScroll } from './lib/scroll.js';
import { readRects } from './lib/sync.js';
import { makeTile, stepTile } from './lib/planes.js';
import { createHero } from './lib/hero.js';
import { pixelRatio, whenVisible } from './lib/support.js';

const decode = (img) => (img.complete && img.naturalWidth
  ? Promise.resolve() : new Promise((ok, no) => {
    img.onload = ok; img.onerror = no;
  }));

// Engine-agnostic gallery: the same code drives OGL and three.js.
export async function startGallery({ engine, canvas, root, heroEl }) {
  const els = [...root.querySelectorAll('[data-plane]')];
  const imgs = els.map((el) => el.querySelector('img'));
  await Promise.all(imgs.map(decode));
  const size = { vw: innerWidth, vh: innerHeight };
  const fit = () => {
    size.vw = innerWidth; size.vh = innerHeight;
    engine.resize(size.vw, size.vh, pixelRatio());
  };
  fit();
  addEventListener('resize', fit);
  const tiles = els.map((el, i) => makeTile(el, engine.plane(imgs[i])));
  const scroll = createScroll();
  const viewport = () => [size.vw, size.vh];
  const hero = createHero({ tiles, scroll, viewport, heroEl });
  wireClicks(tiles, hero, heroEl);

  const app = { engine, scroll, hero, tiles, size, lastRects: [] };
  let last = performance.now();
  let raf = 0;
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    scroll.raf(now);
    const rects = readRects(els, size.vw, size.vh);
    app.lastRects = rects;
    tiles.forEach((t, i) => stepTile(t, rects[i], scroll.velocity, dt));
    engine.render(now);
    raf = requestAnimationFrame(frame);
  };
  // Frames stop while the canvas is off screen or the tab is hidden.
  whenVisible(canvas, (on) => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!on) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  });
  return app;
}

function wireClicks(tiles, hero, heroEl) {
  tiles.forEach((t) => t.el.addEventListener('click', (e) => {
    e.preventDefault();
    const r = t.el.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    hero.openHero(t, {
      x: r.left + r.width / 2 - vw / 2, y: -(r.top + r.height / 2 - vh / 2),
      w: r.width, h: r.height, visible: true,
    });
    heroEl.querySelector('h2').textContent =
      t.el.dataset.title || '';
  }));
  heroEl.querySelector('[data-close]')
    .addEventListener('click', () => hero.closeHero());
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hero.closeHero();
  });
}
