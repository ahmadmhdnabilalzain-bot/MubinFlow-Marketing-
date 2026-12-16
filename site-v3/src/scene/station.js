// One station: a lit ring the thread passes through. The geometry is
// the studio's station.glb when present, else the same parts in code.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

const YELLOW = 0xf5d442;

function ringBoxes(prefix, n, r, y, size, gap) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    if (Math.abs(Math.cos(a)) < gap) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size));
    m.name = `${prefix}-${i}`;
    m.position.set(r * Math.sin(a), y, r * Math.cos(a));
    m.rotation.y = a;
    out.push(m);
  }
  return out;
}

function inCode() {
  const outer = new THREE.Group(), g = new THREE.Group();
  outer.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 1.4, 64));
  base.name = "base"; base.position.y = 0.7;
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(6.2, 6.2, 0.5, 64));
  plate.name = "plate"; plate.position.y = 1.65;
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 24));
  core.name = "core"; core.position.y = 3.4;
  g.add(base, plate, core,
    ...ringBoxes("band", 48, 8.4, 2.7, [1.15, 2.4, 0.9], 0.16),
    ...ringBoxes("inner", 32, 4.6, 2.1, [1.0, 0.7, 0.5], 0.2));
  g.scale.setScalar(0.01); // centimetres to metres, as the glb
  return outer;
}

export async function loadStationSource() {
  const draco = new DRACOLoader().setDecoderPath("/draco/");
  const loader = new GLTFLoader().setDRACOLoader(draco);
  try {
    const gltf = await loader.loadAsync("/models/station.glb");
    return { group: gltf.scene, fromFile: true };
  } catch {
    return { group: inCode(), fromFile: false };
  } finally { draco.dispose(); }
}

const std = (o) => new THREE.MeshPhysicalMaterial(o);
export function materials() {
  return {
    steel: std({ color: 0x2b3544, metalness: 0.85, roughness: 0.34,
      clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    plate: std({ color: 0x10151c, metalness: 0.9, roughness: 0.18,
      clearcoat: 1, clearcoatRoughness: 0.1 }),
    liveBand: std({ color: YELLOW, emissive: YELLOW,
      emissiveIntensity: 0.4, roughness: 0.55 }),
    dimBand: std({ color: 0x2a2615, emissive: 0xf5d442,
      emissiveIntensity: 0.07, roughness: 0.5, metalness: 0.5 }),
    silver: std({ color: 0xc9d2dd, metalness: 0.9, roughness: 0.3 }),
    liveCore: std({ color: YELLOW, emissive: YELLOW,
      emissiveIntensity: 1.4, roughness: 0.2 }),
    dimCore: std({ color: 0x2a2615, emissive: 0xf5d442,
      emissiveIntensity: 0.1, roughness: 0.4 }),
  };
}

export function dress(group, live, M) {
  group.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    const n = o.name || o.parent?.name || "";
    if (n.startsWith("band")) o.material = live ? M.liveBand : M.dimBand;
    else if (n.startsWith("inner")) o.material = M.silver;
    else if (n.startsWith("core")) o.material = live ? M.liveCore : M.dimCore;
    else if (n.startsWith("plate")) o.material = M.plate;
    else o.material = M.steel;
  });
}
