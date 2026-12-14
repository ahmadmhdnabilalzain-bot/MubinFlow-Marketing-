// One material set for a whole scene: every surface is a PBR material
// lit by the same HDRI. Never mix MeshBasic/Lambert/Phong in the set.
import { Color, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';

export const PALETTE = {
  ink: '#16181d', paper: '#f3efe6', steel: '#c4c8d0', blue: '#2438ff',
  glass: '#dfeaff', gold: '#e2b04a',
};

export function materialSet({ transmissionScale = 1 } = {}) {
  const set = {
    // Glass: real transmission needs thickness, or it reads as a bubble.
    glass: new MeshPhysicalMaterial({
      color: PALETTE.glass, metalness: 0, roughness: 0.04,
      transmission: transmissionScale, thickness: 0.9, ior: 1.45,
      attenuationColor: new Color('#9bb8ff'), attenuationDistance: 2.4,
      specularIntensity: 1, envMapIntensity: 1,
    }),
    // Satin metal: roughness 0.3-0.45 keeps highlights broad and soft.
    satin: new MeshStandardMaterial({
      color: PALETTE.steel, metalness: 1, roughness: 0.38,
    }),
    // Matte paper: high roughness, no metal, tiny clearcoat-free sheen.
    paper: new MeshStandardMaterial({
      color: PALETTE.paper, metalness: 0, roughness: 0.92,
    }),
    // Lacquer: dark glossy paint with a clearcoat layer.
    ink: new MeshPhysicalMaterial({
      color: PALETTE.ink, metalness: 0, roughness: 0.42,
      clearcoat: 0.8, clearcoatRoughness: 0.18,
    }),
    // Foil: gold stamp. Metalness 1, lit by the HDRI. A front-facing
    // flat reflects the dark studio wall, so a faint warm emissive keeps
    // the gold from going black.
    foil: new MeshStandardMaterial({
      color: PALETTE.gold, metalness: 1, roughness: 0.3,
      envMapIntensity: 3, emissive: '#b07a18', emissiveIntensity: 0.75,
    }),
    // Accent paint: saturated colour, satin finish.
    blue: new MeshPhysicalMaterial({
      color: PALETTE.blue, metalness: 0, roughness: 0.32,
      clearcoat: 0.5, clearcoatRoughness: 0.25,
    }),
  };
  return set;
}

// Throws if a scene holds a non-PBR material: the consistency test.
export function assertMaterialSet(scene) {
  const bad = new Set();
  scene.traverse((o) => {
    const m = o.material;
    if (!m || o.userData.unlit) return;
    if (!(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
      bad.add(m.type);
    }
  });
  if (bad.size) throw new Error('mixed materials: ' + [...bad].join());
}
