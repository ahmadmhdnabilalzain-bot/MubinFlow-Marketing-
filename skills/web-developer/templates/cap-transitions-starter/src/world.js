// The 3D world: sand-coloured air, three stations with real CC0 models,
// studio lighting from a CC0 HDRI. Built once, never rebuilt.
import {
  Box3, DirectionalLight, Fog, Group, PMREMGenerator, PCFSoftShadowMap, Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { STATIONS } from './config.js';

export function lightRig(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const sun = new DirectionalLight('#fff3e0', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = 5;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s,
    near: 0.5, far: 30 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  return sun;
}

/** The air the stations stand in: one fog colour, no floor plane. */
export function makeAir(scene) {
  scene.fog = new Fog('#d8ccb5', 11, 34);
  return { fogColor: scene.fog.color };
}

/** Soft studio light from a built-in room; swap in an HDRI if wanted. */
export function loadHdri(scene, renderer) {
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  pm.dispose();
  return Promise.resolve();
}

/** Loads every station model; resolves to Group[] in station order. */
export async function loadStations(scene, onEach) {
  const loader = new GLTFLoader();
  return Promise.all(STATIONS.map(async (st, i) => {
    if (!st.model) return null;
    const gltf = await loader.loadAsync(
      `${import.meta.env.BASE_URL}models/${st.model}/${st.model}.gltf`);
    const g = fit(gltf.scene, st.height);
    g.position.copy(st.at);
    g.traverse((o) => { o.castShadow = o.receiveShadow = !!o.isMesh; });
    scene.add(g);
    onEach?.(g, i);
    return g;
  }));
}

/** Centres on the floor and scales to a common height. */
function fit(obj, height) {
  const box = new Box3().setFromObject(obj);
  const size = box.getSize(new Vector3());
  const k = height / size.y;
  obj.scale.setScalar(k);
  box.setFromObject(obj);
  const c = box.getCenter(new Vector3());
  obj.position.set(-c.x, -box.min.y, -c.z);
  const g = new Group();
  g.add(obj);
  return g;
}

