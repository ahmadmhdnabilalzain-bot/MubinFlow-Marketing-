// Renderer, camera, HDRI environment and lights: the studio look.
import {
  Color, DirectionalLight, EquirectangularReflectionMapping,
  PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer,
  NoToneMapping, NeutralToneMapping,
} from 'three';
import { RoomEnvironment } from '@add/environments/RoomEnvironment.js';
import { HDRLoader } from '@add/loaders/HDRLoader.js';
import { pickDpr, watchVisible } from './tier.js';

export const HDRI = '/hdr/studio_small_09_1k.hdr';

export function makeRenderer(canvas, tier, { post = false } = {}) {
  const renderer = new WebGLRenderer({
    canvas, antialias: tier.msaa > 0 && !post,
    powerPreference: 'high-performance', preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  // With postprocessing the tone map moves into the last effect.
  renderer.toneMapping = post ? NoToneMapping : NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = false;
  return renderer;
}

// High tier: the 1.6 MB HDRI. Low tier: a procedural room (0 bytes),
// prefiltered by the same PMREM path, so phones skip the download.
export async function loadEnvironment(renderer, scene, tier, url = HDRI) {
  const pmrem = new PMREMGenerator(renderer);
  let env;
  if (tier?.name === 'low') {
    const room = new RoomEnvironment();
    env = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
  } else {
    const tex = await new HDRLoader().loadAsync(url);
    tex.mapping = EquirectangularReflectionMapping;
    env = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
  }
  pmrem.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.9;
  return env;
}

export function addLights(scene, tier) {
  const key = new DirectionalLight('#fff3e6', 2.4);
  key.position.set(-4, 6, 5);
  const rim = new DirectionalLight('#cfe0ff', 2.8);
  rim.position.set(5, 3.5, -5);
  const fill = new DirectionalLight('#ffffff', 0.35);
  fill.position.set(4, 2, 5);
  scene.add(key, rim, fill);
  return { key, rim, fill };
}

// Wraps setAnimationLoop so every demo pauses off screen and in a hidden
// tab, and under reduced motion draws a few frames and stops.
function budgetLoop(renderer, canvas, tier) {
  const set = renderer.setAnimationLoop.bind(renderer);
  const reducedMotion = tier.reduce;
  let frame = null;
  let on = !document.hidden;
  let drawn = 0;
  const apply = () => {
    const done = reducedMotion && drawn >= 3;
    set(on && frame && !done ? step : null);
  };
  const step = (t) => {
    frame(t);
    drawn += 1;
    if (reducedMotion && drawn >= 3) apply();
  };
  renderer.setAnimationLoop = (fn) => {
    frame = fn;
    drawn = 0;
    apply();
  };
  watchVisible(canvas, (visible) => {
    on = visible;
    apply();
  });
}

// `stage.dpr` is the live pixel ratio. The budget loop moves it; resize
// reuses it. `dispose` removes the listener so a route change leaks none.
export function makeStage(canvas, tier, opts = {}) {
  const renderer = makeRenderer(canvas, tier, opts);
  const scene = new Scene();
  scene.background = new Color(opts.bg || '#e9edf4');
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const stage = { renderer, scene, camera, dpr: 0 };
  budgetLoop(renderer, canvas, tier);
  stage.fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const fitted = pickDpr(tier, w, h);
    stage.dpr = Math.min(stage.dpr || 9, fitted, 2);
    renderer.setPixelRatio(stage.dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return { w, h };
  };
  stage.setDpr = (v) => {
    stage.dpr = Math.min(v, 2);
    renderer.setPixelRatio(stage.dpr);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  };
  stage.dispose = () => removeEventListener('resize', stage.fit);
  addEventListener('resize', stage.fit);
  stage.fit();
  return stage;
}
