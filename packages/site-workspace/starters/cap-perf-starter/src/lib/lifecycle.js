// Render only when the page can show it: tab visible AND canvas on
// screen. One place owns the loop; dispose() frees everything.
export function createLoop(renderer, canvas, frame, budget) {
  let onScreen = true, tabVisible = !document.hidden, last = 0, n = 0;
  const stats = { frames: 0, pauses: 0, paused: false };
  const step = (now) => {
    const dt = last ? now - last : 16.7;
    last = now;
    frame(now / 1000, dt);
    budget?.tick(dt);
    stats.frames = n += 1;
  };
  const sync = () => {
    const want = onScreen && tabVisible;
    if (want === !stats.paused) return;
    stats.paused = !want;
    if (want) { last = 0; budget?.reset(); renderer.setAnimationLoop(step); }
    else { renderer.setAnimationLoop(null); stats.pauses += 1; }
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting; sync();
  }, { threshold: 0 });
  io.observe(canvas);
  const vis = () => { tabVisible = !document.hidden; sync(); };
  document.addEventListener('visibilitychange', vis);
  renderer.setAnimationLoop(step);
  return {
    stats,
    stop() {
      renderer.setAnimationLoop(null);
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    },
  };
}

// Free GPU memory held by a scene: geometries, materials, textures,
// render targets; then the renderer and, last, the GL context.
export function disposeScene(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      m.dispose();
    }
  });
  scene.environment?.dispose();
  if (scene.background?.isTexture) scene.background.dispose();
}

export function disposeRenderer(renderer, { loseContext = true } = {}) {
  renderer.dispose();
  renderer.renderLists.dispose();
  if (loseContext) renderer.forceContextLoss();
}
