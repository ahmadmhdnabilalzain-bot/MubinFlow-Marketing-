// Page chrome around the canvas: film grain, a curtain entrance, massive
// blended type, a nav with magnetic links and a cursor. Transform and
// clip-path only: nothing here animates layout. Off for reduced motion.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const PAGES = [['01-path', 'Path'], ['02-reveal', 'Reveal'],
  ['03-portrait', 'Portrait']];

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  return e;
};

// A 128px noise tile drawn once; the layer jitters in steps (CSS).
function grain() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data.set([v, v, v, 255], i);
  }
  x.putImageData(d, 0, 0);
  const g = el('div', 'grain');
  g.style.backgroundImage = `url(${c.toDataURL()})`;
  return g;
}

const letters = (word) => [...word].map((ch, i) =>
  `<span style="--i:${i}">${ch}</span>`).join('');

function nav(page) {
  const n = el('nav', 'nav');
  n.innerHTML = PAGES.map(([id, label], i) => `<a class="magnet"
    href="/${id}.html" style="--i:${i}"${id === page
  ? ' aria-current="page"' : ''}><span>${label}</span></a>`).join('');
  return n;
}

function cursor() {
  const dot = el('div', 'cursor');
  document.body.append(dot);
  document.documentElement.classList.add('has-cursor');
  const at = { x: -50, y: -50, tx: -50, ty: -50 };
  addEventListener('pointermove', (e) => {
    at.tx = e.clientX;
    at.ty = e.clientY;
    const hot = e.target.closest?.('a, button, .magnet');
    dot.classList.toggle('big', !!hot);
  });
  const tick = () => {
    at.x += (at.tx - at.x) * 0.2;
    at.y += (at.ty - at.y) * 0.2;
    dot.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
    requestAnimationFrame(tick);
  };
  tick();
}

// Links lean toward the pointer inside a 90px halo, then spring back.
function magnets() {
  const links = [...document.querySelectorAll('.magnet')];
  addEventListener('pointermove', (e) => {
    for (const a of links) {
      const r = a.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < 90 + r.width / 2;
      a.style.transform = near
        ? `translate3d(${dx * 0.3}px, ${dy * 0.3}px, 0)` : '';
    }
  });
}

export function initChrome({ mega, page }) {
  const body = document.body;
  // Captures pin a chapter: no entrance, the frame must be final.
  if (new URLSearchParams(location.search).has('still')) {
    document.documentElement.classList.add('instant');
  }
  body.append(grain(), el('div', 'curtain'), nav(page),
    el('div', 'mega', letters(mega)));
  if (!reduce && fine) { cursor(); magnets(); }
  // Entrance: the curtain lifts, letters rise, nav slides in, in order.
  // It never waits for WebGL: the headline is HTML and is shown first.
  requestAnimationFrame(() => requestAnimationFrame(() =>
    body.classList.add('in')));
}

// Scroll progress drives the mega type's drift (CSS var --p, 0..1).
export const setProgress = (p) => document.documentElement.style
  .setProperty('--p', p.toFixed(4));
