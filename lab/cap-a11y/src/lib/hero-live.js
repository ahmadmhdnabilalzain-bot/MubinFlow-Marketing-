// Mounts the live scene on the canvas. Returns { stop }.
import { buildScene, makeCamera, makeRenderer, applyEnv } from
  './hero-3d.js';

const BUDGET = { high: 1.8e6, low: 0.9e6 }; // device pixels per frame

export function tierFor(w) { return w < 700 ? 'low' : 'high'; }

export function mountLive(canvas, stage) {
  const tier = tierFor(innerWidth);
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, Math.min(devicePixelRatio, 2,
    Math.sqrt(BUDGET[tier] / Math.max(1, rect.width * rect.height))));
  const r = makeRenderer(canvas, { dpr, shadow: tier === 'high' ? 1024 : 0 });
  const { scene, world, lamp, ring, key } = buildScene();
  if (tier === 'high') key.shadow.mapSize.set(1024, 1024);
  else key.castShadow = false;
  applyEnv(r, scene);
  const cam = makeCamera(rect.width / rect.height);
  const px = { x: 0 };
  const onMove = (e) => { px.x = (e.clientX / innerWidth - 0.5) * 2; };
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', onMove, { passive: true });
  }
  const size = () => {
    const b = canvas.getBoundingClientRect();
    r.setSize(b.width, b.height, false);
    cam.aspect = b.width / b.height;
    cam.position.z = cam.aspect < 1.2 ? 11.5 : 8.6;
    cam.updateProjectionMatrix();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  let visible = true, alive = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(stage);
  const t0 = performance.now();
  r.setAnimationLoop((now) => {
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;
    world.rotation.y += ((Math.sin(t * 0.25) * 0.3 + px.x * 0.18)
      - world.rotation.y) * 0.05;
    ring.position.y = 0.83 + Math.sin(t * 0.8) * 0.05;
    lamp.userData.core.material.emissiveIntensity = 2.4
      + Math.sin(t * 5) * 0.12;
    r.render(scene, cam);
    if (!window.__ready) window.__ready = true;
  });
  stage.dataset.live = '';
  return { stop() {
    if (!alive) return;
    alive = false;
    r.setAnimationLoop(null);
    ro.disconnect(); io.disconnect();
    removeEventListener('pointermove', onMove);
    delete stage.dataset.live;
    r.dispose(); r.forceContextLoss();
    // A lost context cannot be reused: swap in a fresh canvas.
    canvas.replaceWith(canvas.cloneNode(false));
  } };
}
