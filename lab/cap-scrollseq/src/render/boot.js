// Offline renderer page: window.__render(i, n, w, h) -> PNG data URL.
import {
  Color, DirectionalLight, EquirectangularReflectionMapping, Mesh,
  PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  Scene, ShadowMaterial, SRGBColorSpace, WebGLRenderer, NeutralToneMapping,
} from 'three';
import { HDRLoader } from '@add/loaders/HDRLoader.js';
import { pose } from './pose.js';
import { buildProduct, applyPose } from './product.js';

export const BG = '#eceef2';

async function makeEnv(renderer) {
  const tex = await new HDRLoader().loadAsync('/hdr/studio_small_09_1k.hdr');
  tex.mapping = EquirectangularReflectionMapping;
  const env = new PMREMGenerator(renderer).fromEquirectangular(tex).texture;
  tex.dispose();
  return env;
}

function addLights(scene) {
  const key = new DirectionalLight('#fff4e8', 2.6);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7,
    bottom: -7, near: 1, far: 30 });
  key.shadow.radius = 9;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0004;
  const rim = new DirectionalLight('#d6e4ff', 2.2);
  rim.position.set(5, 3.5, -5);
  scene.add(key, rim);
}

function aim(camera, c, w, h) {
  const portrait = w / h < 1;
  camera.aspect = w / h;
  // Portrait sits farther back; landscape a touch closer.
  const r = c.dist * (portrait ? 1.55 : 0.9);
  camera.position.set(Math.sin(c.az) * Math.cos(c.el) * r,
    c.aimY + Math.sin(c.el) * r, Math.cos(c.az) * Math.cos(c.el) * r);
  camera.lookAt(0, c.aimY, 0);
  // Leave room for copy: product right of centre, or above the text.
  if (portrait) camera.setViewOffset(w, h, 0, h * 0.1, w, h);
  else camera.setViewOffset(w, h, -w * 0.14, 0, w, h);
  camera.updateProjectionMatrix();
}

export async function boot() {
  const canvas = document.getElementById('c');
  // Frames are drawn on request, never in a loop. Wait for a visible tab
  // so the browser does not throttle the draw; the pose for frame i never
  // depends on time, so reduced motion changes nothing in the output.
  if (document.hidden) {
    await new Promise((go) => addEventListener('visibilitychange', go,
      { once: true }));
  }
  canvas.dataset.reducedMotion = String(
    matchMedia('(prefers-reduced-motion: reduce)').matches);
  const renderer = new WebGLRenderer({ canvas, antialias: true,
    preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setClearColor(new Color(BG));
  const scene = new Scene();
  scene.environment = await makeEnv(renderer);
  scene.environmentIntensity = 0.85;
  addLights(scene);
  const floor = new Mesh(new PlaneGeometry(60, 60),
    new ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const obj = buildProduct();
  scene.add(floor, obj.root);
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  window.__render = (i, n, w, h) => {
    const p = pose(i / (n - 1));
    applyPose(p, obj);
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1));
    aim(camera, p.cam, w, h);
    renderer.render(scene, camera);
    return canvas.toDataURL('image/png');
  };
  window.__ready = true;
}
boot();
