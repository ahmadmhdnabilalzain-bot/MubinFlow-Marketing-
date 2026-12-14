// Renderer, fixed camera, HDRI, key/rim light with soft shadows onto a
// back catcher. Same studio look as lab/craft-3d, trimmed for physics.
import {
  Color, DirectionalLight, EquirectangularReflectionMapping, Mesh,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { HDRLoader } from '@add/loaders/HDRLoader.js';
import { pickDpr } from './tier.js';

const FOV = 30;
const DIST = 24;

export function makeStage(canvas, tier, bg = '#e9edf4') {
  const renderer = new WebGLRenderer({
    canvas, antialias: tier.msaa > 0, powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = tier.shadow > 0;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // we flag it per rendered frame
  const scene = new Scene();
  scene.background = new Color(bg);
  const camera = new PerspectiveCamera(FOV, 1, 1, 80);
  camera.position.set(0, 0, DIST);
  const view = { w: 1, h: 1, hw: 1, hh: 1 };
  const fit = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(pickDpr(tier, w, h));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.w = w; view.h = h;
    view.hh = DIST * Math.tan((FOV / 2) * Math.PI / 180);
    view.hw = view.hh * camera.aspect;
  };
  fit();
  return { renderer, scene, camera, view, fit };
}

export async function loadEnvironment(renderer, scene, url) {
  const pmrem = new PMREMGenerator(renderer);
  const tex = await new HDRLoader().loadAsync(url);
  tex.mapping = EquirectangularReflectionMapping;
  scene.environment = pmrem.fromEquirectangular(tex).texture;
  scene.environmentIntensity = 0.9;
  tex.dispose();
  pmrem.dispose();
}

export function addLights(scene, tier) {
  const key = new DirectionalLight('#fff3e6', 2.4);
  key.position.set(-6, 9, 12);
  const rim = new DirectionalLight('#cfe0ff', 2.2);
  rim.position.set(7, 4, -6);
  scene.add(key, rim);
  if (tier.shadow > 0) {
    key.castShadow = true;
    key.shadow.mapSize.set(tier.shadow, tier.shadow);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
  }
  return key;
}

// Fit the key light's shadow frustum to the visible slab.
export function fitShadow(key, view) {
  const c = key.shadow.camera;
  const r = Math.hypot(view.hw, view.hh) * 1.2;
  c.left = -r; c.right = r; c.top = r; c.bottom = -r;
  c.near = 1; c.far = 60;
  c.updateProjectionMatrix();
}

export function makeCatcher(z, opacity = 0.18) {
  const m = new Mesh(new PlaneGeometry(400, 400),
    new ShadowMaterial({ opacity, color: '#1a2140' }));
  m.position.z = z;
  m.receiveShadow = true;
  return m;
}
