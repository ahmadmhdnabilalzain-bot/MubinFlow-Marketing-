// Mounts the live scene. Put the supplied meshopt + KTX2 .glb at MODEL
// (the transcoder files go in public/basis). No stand-in is drawn: with
// no model the load fails and the poster stays.
import { PerspectiveCamera, Scene, WebGLRenderer, Color,
  NeutralToneMapping, SRGBColorSpace } from 'three';
import { ENV } from './assets.js';
import { loadBakedEnv } from './lib/env.js';
import { createBudget } from './lib/budget.js';
import { createLoop, disposeScene, disposeRenderer } from './lib/lifecycle.js';
import { fitDpr } from './tier.js';

const MODEL = `${import.meta.env.BASE_URL}models/product.glb`;
// The first frame is drawn at this pixel ratio and stepped up to the
// target by `ramp()` once the canvas is showing: the first draw is the
// costliest task on a phone, and the poster is still fading out.
const START_DPR = 0.5;

async function loadModel(renderer) {
  const [{ GLTFLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise
    .all([import('@add/loaders/GLTFLoader.js'),
      import('@add/loaders/KTX2Loader.js'),
      import('@add/libs/meshopt_decoder.module.js')]);
  const ktx2 = new KTX2Loader().setTranscoderPath(`${import.meta.env.BASE_URL}basis/`)
    .detectSupport(renderer);
  const gltf = await new GLTFLoader().setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL);
  ktx2.dispose();
  return gltf.scene;
}

export async function mountScene(canvas, tier, progress) {
  // At a pixel ratio of 2 or more, MSAA costs memory and first-frame
  // time for edges the density already hides.
  const renderer = new WebGLRenderer({ canvas, powerPreference:
    'high-performance', antialias: tier.name === 'high' && devicePixelRatio < 2 });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  scene.background = new Color('#e9edf4');
  scene.environment = await loadBakedEnv(ENV);
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const model = await loadModel(renderer);
  scene.add(model);
  const stage = { dpr: 0, max: 0 };
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    stage.max = fitDpr(tier, w, h);
    stage.dpr = Math.min(stage.dpr || START_DPR, stage.max);
    renderer.setPixelRatio(stage.dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  stage.setDpr = (v) => { stage.dpr = v; renderer.setPixelRatio(v);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); };
  fit();
  addEventListener('resize', fit);
  let smooth = 0;
  const loop = createLoop(renderer, canvas, (t, dt) => {
    smooth += (progress() - smooth) * (1 - Math.exp(-dt / 140));
    const a = smooth * 1.15, d = 6 * (1 - 0.22 * smooth);
    camera.position.set(Math.sin(a) * d, 1.2, Math.cos(a) * d);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }, createBudget(stage, tier));
  return { renderer, scene, camera, ramp: () => stage.setDpr(stage.max),
    dispose() {
      loop.stop();
      removeEventListener('resize', fit);
      disposeScene(scene);
      disposeRenderer(renderer);
    } };
}
