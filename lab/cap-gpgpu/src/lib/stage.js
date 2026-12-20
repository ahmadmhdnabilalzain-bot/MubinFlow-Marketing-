// Renderer, scene, camera and a DPR-capped resize. The canvas is sized
// by CSS; the drawing buffer follows it, never above the tier budget.
import { PerspectiveCamera, Scene, WebGLRenderer, MathUtils } from 'three';
import { pickDpr, watchVisible } from './tier.js';

export function makeStage(canvas, tier, { bg = '#07090f', fov = 40 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false,
    powerPreference: 'high-performance' });
  renderer.setClearColor(bg, 1);
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  const stage = { renderer, scene, camera, w: 1, h: 1, dpr: 1, hooks: [],
    visible: !document.hidden, reducedMotion: tier.reduce };
  // Demos check stage.visible before drawing; off screen costs nothing.
  watchVisible(canvas, (on) => { stage.visible = on; });
  stage.resize = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    const dpr = pickDpr(tier, w, h);
    stage.dpr = Math.min(dpr, 2);
    renderer.setPixelRatio(stage.dpr);
    renderer.setSize(w, h, false);
    stage.w = w; stage.h = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Pixels per world unit at distance 1, for point sizes.
    stage.px = (h * stage.dpr) / (2 * Math.tan(MathUtils.degToRad(fov / 2)));
    stage.hooks.forEach((fn) => fn(stage));
  };
  addEventListener('resize', stage.resize);
  stage.resize();
  return stage;
}

// Hide the poster once the first frame is on screen.
export function revealCanvas(canvas) {
  requestAnimationFrame(() => canvas.classList.add('on'));
}

// No GL, software GL or the reduced tier: keep the poster visible.
export function showPoster(why) {
  document.documentElement.dataset.poster = why;
  window.__ready = true;
}
