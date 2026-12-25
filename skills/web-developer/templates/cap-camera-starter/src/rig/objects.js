// The studio set: four real CC0 Poly Haven glTF objects with their own
// PBR textures, normalised to a height and grounded on the floor.
import { Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';

// id, height in scene units, [x, z], yaw
export const SET = {
  ceramic: { id: 'ceramic_vase_02', h: 2.1, at: [-2.1, 0.0], yaw: 0.4 },
  brass: { id: 'brass_vase_03', h: 1.7, at: [-0.5, 0.45], yaw: 0.0 },
  lantern: { id: 'brass_diya_lantern', h: 1.15, at: [1.15, 0.7], yaw: 0.5 },
  bust: { id: 'marble_bust_01', h: 1.9, at: [2.6, -0.1], yaw: -0.55 },
};

function ground(model, h) {
  const box = new Box3().setFromObject(model);
  model.scale.setScalar(h / box.getSize(new Vector3()).y);
  model.updateMatrixWorld(true);
  const b = new Box3().setFromObject(model);
  const g = new Group();
  model.position.set(-(b.max.x + b.min.x) / 2, -b.min.y,
    -(b.max.z + b.min.z) / 2);
  g.add(model);
  return g;
}

export async function buildSet(anisotropy = 8) {
  const loader = new GLTFLoader();
  const hero = new Group(), parts = {};
  await Promise.all(Object.entries(SET).map(async ([name, o]) => {
    const gltf = await loader.loadAsync(
      `${import.meta.env.BASE_URL}models/${o.id}/${o.id}_1k.gltf`);
    gltf.scene.traverse((m) => {
      if (!m.isMesh) return;
      for (const t of [m.material.map, m.material.normalMap,
        m.material.roughnessMap, m.material.metalnessMap]) {
        if (t) t.anisotropy = anisotropy;
      }
    });
    const g = ground(gltf.scene, o.h);
    g.position.set(o.at[0], 0, o.at[1]);
    g.rotation.y = o.yaw;
    parts[name] = g;
    hero.add(g);
  }));
  hero.userData.parts = parts;
  return hero;
}
