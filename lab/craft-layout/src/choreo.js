import { animate } from 'motion';

// A fallback: no CSS view() timelines -> IntersectionObserver class.
export function revealFallback() {
  if (CSS.supports('animation-timeline: view()')) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

// D: swap the ground colour as each chapter crosses mid-screen.
export function grounds(root) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) root.dataset.g = e.target.dataset.ground;
  }), { rootMargin: '-45% 0px -45% 0px' });
  root.querySelectorAll('[data-ground]').forEach((c) => io.observe(c));
}

// F: pointer-drag with a spring settle (Motion animate on release).
export function draggable(area) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  area.querySelectorAll('.dcard').forEach((c, i) => {
    let x = 0, y = 0, sx, sy, vx = 0, vy = 0, lt = 0;
    const put = () => { c.style.transform = `translate(${x}px, ${y}px)`; };
    const clamp = () => {
      const a = area.getBoundingClientRect(), r = c.getBoundingClientRect();
      x = Math.min(Math.max(x, x - (r.left - a.left)),
        x + (a.right - r.right));
      y = Math.min(Math.max(y, y - (r.top - a.top)), y + (a.bottom - r.bottom));
    };
    c.tabIndex = 0;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId); c.classList.add('g');
      sx = e.clientX - x; sy = e.clientY - y; lt = e.timeStamp;
      c.style.zIndex = 10 + Date.now() % 1e6;
    });
    c.addEventListener('pointermove', (e) => {
      if (!c.classList.contains('g')) return;
      const dt = Math.max(1, e.timeStamp - lt); lt = e.timeStamp;
      const nx = e.clientX - sx, ny = e.clientY - sy;
      vx = (nx - x) / dt; vy = (ny - y) / dt; x = nx; y = ny; clamp(); put();
    });
    const up = () => {
      c.classList.remove('g');
      if (reduce) return;
      const tx = x + vx * 160, ty = y + vy * 160, x0 = x, y0 = y;
      animate(0, 1, { type: 'spring', stiffness: 120, damping: 18,
        onUpdate: (t) => { x = x0 + (tx - x0) * t; y = y0 + (ty - y0) * t;
          clamp(); put(); } });
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0],
        ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!k) return; e.preventDefault(); x += k[0]; y += k[1]; clamp(); put();
    });
    const w = area.clientWidth;
    x = (i * 0.27 * w) % (w * 0.7); y = 24 + i * 36; put();
  });
}
