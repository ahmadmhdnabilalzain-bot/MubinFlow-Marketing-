// The hero used by the poster and performance demos: fitted, tiered.
import { Vector3 } from 'three';
import { studio } from './scene-kit.js';
import { materialSet } from './materials.js';
import { buildStillLife } from './hero.js';
import { fitObject, ndcRect, toPx } from './fit.js';
import { run } from './run.js';

export async function mountHero(canvas, onFrame) {
  const s = await studio({ canvas });
  const { renderer, scene, camera, shadows } = s;
  const hero = buildStillLife(materialSet());
  scene.add(hero);
  const w = canvas.clientWidth, h = canvas.clientHeight, portrait = h > w;
  const rect = fitObject(camera, hero, new Vector3(0.4, 0.9, 0.3),
    new Vector3(0.15, portrait ? 0.34 : 0.22, 1).normalize(), {
      margin: 0.05, band: portrait ? [-0.96, 0.5] : [-0.9, 0.95],
      xband: portrait ? [-1, 1] : [-0.2, 1] });
  run(renderer, (t) => {
    hero.rotation.y = Math.sin(t * 0.3) * 0.1;
    shadows.render(scene);
    renderer.render(scene, camera);
    onFrame?.(t);
  });
  return { ...s, px: toPx(rect, w, h), ndcRect, hero };
}

// Resolve after LCP (or a timeout): heavy work waits behind the poster.
export function afterLcp(timeout = 2500) {
  return new Promise((resolve) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      resolve(performance.now());
    };
    try {
      new PerformanceObserver(() => setTimeout(go, 150))
        .observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* older browsers: fall through to the timer */ }
    setTimeout(go, timeout);
  });
}
