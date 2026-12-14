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
