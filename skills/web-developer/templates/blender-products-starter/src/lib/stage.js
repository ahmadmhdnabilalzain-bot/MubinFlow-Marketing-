// Renderer, camera, HDRI environment and lights: the studio look.
import {
  Color, DirectionalLight, EquirectangularReflectionMapping,
  PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer,
  NoToneMapping, NeutralToneMapping,
} from 'three';
import { HDRLoader } from '@add/loaders/HDRLoader.js';
import { pickDpr } from './tier.js';

export const HDRI = `${import.meta.env.BASE_URL}hdr/studio_small_09_1k.hdr`;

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

export async function loadEnvironment(renderer, scene, url = HDRI) {
  const pmrem = new PMREMGenerator(renderer);
  const tex = await new HDRLoader().loadAsync(url);
  tex.mapping = EquirectangularReflectionMapping;
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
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

export function makeStage(canvas, tier, opts = {}) {
  const renderer = makeRenderer(canvas, tier, opts);
  const scene = new Scene();
  scene.background = new Color(opts.bg || '#e9edf4');
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(pickDpr(tier, w, h));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return { w, h };
  };
  addEventListener('resize', fit);
  fit();
  return { renderer, scene, camera, fit };
}
