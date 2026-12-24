// The base every scene here starts from (three 0.187.0).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

export const phone = matchMedia('(max-width: 700px)').matches;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const token = (name) => {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name).trim();
  if (!v) throw new Error(`no brand value for ${name}`);
  return v;
};

export function makeStage(canvas, { fov = 28, exposure = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true,
    powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(token('--brand-ground'));
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 50);
  return { THREE, renderer, scene, camera };
}

// Real light: a photographed studio, then one key that casts.
export async function light({ renderer, scene }, { env = 0.9, key = 2.2,
  at = [-1.2, 2.6, 1.4] } = {}) {
  const hdr = await new HDRLoader().loadAsync('studio.hdr');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity = env;
  hdr.dispose();
  pmrem.dispose();
  const sun = new THREE.DirectionalLight(0xffe4c4, key);
  sun.position.set(...at);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.01;
  Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.6,
    bottom: -1.2, near: 0.5, far: 8 });
  scene.add(sun);
  return sun;
}

export function floor(scene, opacity = 0.45) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
    new THREE.ShadowMaterial({ opacity }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// GLB with meshopt geometry and KTX2 textures; scaled to `height`,
// centred, standing on y = 0. `skip` names materials that trail off
// (a strap, a cable) and must not decide the size or the centre.
export async function load(renderer, url, height = 1,
  { onProgress, skip } = {}) {
  const ktx2 = new KTX2Loader().setTranscoderPath('three/examples/jsm/' +
    'libs/basis/').detectSupport(renderer);
  const loader = new GLTFLoader().setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url, onProgress);
  ktx2.dispose();
  const model = gltf.scene;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  model.traverse((o) => {
    if (o.isMesh && !skip?.test(o.material.name)) box.expandByObject(o);
  });
  const size = box.getSize(new THREE.Vector3());
  const mid = box.getCenter(new THREE.Vector3());
  const s = height / size.y;
  model.scale.setScalar(s);
  model.position.set(-mid.x * s, -box.min.y * s, -mid.z * s);
  model.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.name === 'Camera_01_lens') {
      o.material.color.set(0x0a0d14); // was 0.8 grey: a white plug
      o.material.roughness = 0.03;
    }
    o.castShadow = true;
    o.receiveShadow = true;
  });
  const holder = new THREE.Group();
  holder.add(model);
  return { holder, gltf, model };
}

// Stand far enough back that the thing fits, wide or tall screen alike.
export function frame(camera, target, radius, { fill = 0.78, lift = 0.25,
  side = 0 } = {}) {
  const v = THREE.MathUtils.degToRad(camera.fov) / 2;
  const h = Math.atan(Math.tan(v) * camera.aspect);
  const d = radius / Math.sin(Math.min(v, h)) / (fill + 0.22);
  camera.position.set(target.x + d * side, target.y + d * lift,
    target.z + d);
  camera.lookAt(target);
}

// Draw only when something changed; resize follows the canvas box.
export function loop(stage, canvas, step, onResize) {
  const { renderer, scene, camera } = stage;
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function tick() {
    raf = 0;
    const more = step?.();
    (stage.draw ?? (() => renderer.render(scene, camera)))();
    if (more) ask();
  }
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    onResize?.(w, h);
    ask();
  }).observe(canvas);
  return ask;
}

// Free the graphics memory when the scene leaves the page.
export function dispose({ renderer, scene }) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat().filter(Boolean)) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      m.dispose();
    }
  });
  scene.environment?.dispose();
  renderer.dispose();
}
