// Load a product GLB, normalise it and apply baked AO / lightmap.
import { Box3, SRGBColorSpace, TextureLoader, Vector3 } from 'three';
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '@add/libs/meshopt_decoder.module.js';
import { DRACOLoader } from '@add/loaders/DRACOLoader.js';
import { KTX2Loader } from '@add/loaders/KTX2Loader.js';

export const HEIGHT = { bottle: 2.0, lantern: 1.9, phone: 2.2 };

export function makeLoader(renderer) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const draco = new DRACOLoader().setDecoderPath('/draco/');
  loader.setDRACOLoader(draco);
  const ktx2 = new KTX2Loader().setTranscoderPath('/basis/');
  loader.setKTX2Loader(ktx2.detectSupport(renderer));
  return loader;
}

export async function loadProduct(loader, name, file, renderer) {
  const gltf = await loader.loadAsync(`/models/${name}.${file}.glb`);
  const model = gltf.scene;
  const size = new Box3().setFromObject(model).getSize(new Vector3());
  model.userData.base = HEIGHT[name] / size.y;
  model.scale.setScalar(model.userData.base);
  model.updateMatrixWorld(true);
  const b = new Box3().setFromObject(model);
  model.position.set(-(b.max.x + b.min.x) / 2, -b.min.y,
    -(b.max.z + b.min.z) / 2);
  const max = renderer.capabilities.getMaxAnisotropy();
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const t of [o.material.map, o.material.normalMap,
      o.material.emissiveMap]) if (t) t.anisotropy = max;
  });
  return model;
}

// AO ships inside the GLB (occlusionTexture). The lightmap has no glTF
// slot, so load it here and use the channel the AO map was exported on.
export async function applyBake(model, name, { ao = 1, light = 0.6 } = {}) {
  const src = await new TextureLoader().loadAsync(
    `/models/${name}.light.webp`);
  src.flipY = false;
  src.colorSpace = SRGBColorSpace;
  const byChannel = {};
  model.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || !m || !m.aoMap) return;
    const ch = m.aoMap.channel;
    byChannel[ch] ||= Object.assign(src.clone(), { channel: ch,
      needsUpdate: true });
    m.aoMapIntensity = ao;
    m.lightMap = byChannel[ch];
    m.lightMapIntensity = light;
    m.needsUpdate = true;
  });
}

// Per-material tuning applied after load: the glTF values are physical,
// the web tone map needs the glow and the screen glare pulled back.
export const TUNE = {
  LanternShade: { emissiveIntensity: 0.9 },
  PhoneScreen: { envMapIntensity: 0.25 },
  PhoneFront: { envMapIntensity: 0.5 },
};

export function tune(model) {
  model.traverse((o) => {
    const t = o.isMesh && TUNE[o.name];
    if (t) Object.assign(o.material, t);
  });
}

// Fit a box into the camera view at any aspect. `lift` moves the object
// down the screen (portrait: leave room for the copy above it).
export function frame(camera, box, { pad = 1.25, lift = 0 } = {}) {
  const size = box.getSize(new Vector3());
  const mid = box.getCenter(new Vector3());
  const t = Math.tan((camera.fov * Math.PI) / 360);
  const dist = Math.max(size.y / 2 / t, size.x / 2 / (t * camera.aspect))
    * pad + size.z / 2;
  const visible = 2 * dist * t;
  camera.position.set(mid.x, mid.y + visible * lift * 0.5, mid.z + dist);
  camera.lookAt(mid.x, mid.y + visible * lift, mid.z);
}
