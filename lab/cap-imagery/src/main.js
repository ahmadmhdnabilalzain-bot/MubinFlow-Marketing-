// Mount the shader ground when allowed; otherwise the treated photo stays.
import { mountGround } from './shader-ground.js';

const cover = document.getElementById('cover');
const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowTier = params.get('tier') === 'low' || params.has('poster');

function start() {
  const g = mountGround(cover.querySelector('.ground'),
    { seed: 3, t: +(params.get('t') || 0), maxDpr: lowTier ? 1 : 1.5 });
  if (!g) return;
  cover.classList.add('gl');
  if (reduce || lowTier || params.has('still')) return;
  let t = 0, on = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; })
    .observe(cover);
  const loop = () => { if (on) g.draw((t += 0.016)); requestAnimationFrame(loop); };
  loop();
}
if (!params.has('poster')) start();
window.__ready = true;

// Choreography: transform, opacity and filter only. Skipped entirely
// for reduced motion, so content is simply there.
function choreograph() {
  if (reduce) return;
  document.documentElement.classList.add('rv');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.grid li, .stage > *, h2.mono, .dev')
    .forEach((el, i) => { el.style.setProperty('--i', i % 4); io.observe(el); });
  const par = [...document.querySelectorAll('[data-par]')];
  const tick = () => par.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    const k = (r.top + r.height / 2 - innerHeight / 2) * el.dataset.par;
    el.style.translate = `0 ${k.toFixed(1)}px`;
  });
  addEventListener('scroll', () => requestAnimationFrame(tick),
    { passive: true });
  tick();
}
choreograph();

// Generated textures appear only when graded renders exist; no stand-ins.
fetch('/out/gpu-manifest.json').then((r) => (r.ok ? r.json() : []))
  .catch(() => []).then((names) => {
    if (!names.length) return;
    const sec = document.getElementById('generated');
    const ul = sec.querySelector('ul');
    names.slice(0, 4).forEach((n) => {
      const li = document.createElement('li');
      li.innerHTML = `<img src="/out/${n}-960.webp" alt="" loading="lazy">`
        + `<span class="mono">${n.replace('gpu-', '')}</span>`;
      ul.append(li);
    });
    sec.hidden = false;
  });
