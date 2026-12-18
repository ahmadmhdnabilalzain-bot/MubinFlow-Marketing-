// A recipe as a Three.js scene graph: parts in groups, materials,
// the design on the faces that hold it. Size is normalised so every
// model fills the frame the same way at zoom 1.
import * as THREE from "three";
import { marketingGeometry } from "./geometry";
import type { MarketingMaterial, MarketingModel, MarketingPart }
  from "./types";

export const MARKETING_FIT = 10;

function material(m: MarketingMaterial, part: MarketingPart,
  art: THREE.Texture | null): THREE.Material {
  const printed = part.art !== undefined && art !== null;
  if (part.screen && part.art) {
    return printed ? new THREE.MeshBasicMaterial({ map: art,
      toneMapped: false }) : new THREE.MeshBasicMaterial({
      color: part.art.empty, toneMapped: false });
  }
  const p = new THREE.MeshPhysicalMaterial({
    color: printed ? "#ffffff" : (part.art?.empty ?? m.colour),
    roughness: m.rough, metalness: m.metal,
    clearcoat: m.clearcoat ?? 0, ...(printed ? { map: art } : {}),
    ...(m.emissive ? { emissive: m.emissive, emissiveIntensity: 1.2 } : {}),
  });
  if (m.opacity !== undefined || m.glass) {
    p.transparent = true; p.opacity = m.opacity ?? 0.3;
    p.depthWrite = false;
  }
  if (part.art) { p.polygonOffset = true; p.polygonOffsetFactor = -2; }
  return p;
}

function glassOver(part: MarketingPart): THREE.Mesh {
  const g = new THREE.Mesh(marketingGeometry(part.shape),
    new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02,
      metalness: 0, clearcoat: 1, transparent: true, opacity: 0.06,
      depthWrite: false }));
  g.position.z = 0.004;
  return g;
}

function mesh(part: MarketingPart, art: THREE.Texture | null): THREE.Object3D {
  const g = marketingGeometry(part.shape, part.art?.rect);
  const m = new THREE.Mesh(g, material(part.material, part, art));
  m.castShadow = !part.screen && part.material.opacity === undefined;
  m.receiveShadow = !part.screen;
  m.name = part.id;
  const holder = new THREE.Group();
  holder.name = `part:${part.id}`;
  holder.add(m);
  if (part.screen) holder.add(glassOver(part));
  holder.position.set(...part.at);
  if (part.rot) {
    holder.rotation.set(...part.rot.map((d) => d * Math.PI / 180) as
      [number, number, number], "YXZ");
  }
  holder.userData["stage"] = part.stage === true;
  return holder;
}

export type Built = {
  root: THREE.Group;
  /** The part of the scene that rotates with the pose. */
  object: THREE.Group;
  /** Half the diagonal of the model, after fitting. */
  radius: number;
  size: THREE.Vector3;
};

/** The model as a group centred on the origin and fitted to ten
 * units on its longest side. */
export function marketingBuild(model: MarketingModel,
  art: THREE.Texture | null = null): Built {
  const object = new THREE.Group();
  const groups = new Map<string, THREE.Group>();
  for (const [name, g] of Object.entries(model.groups)) {
    const o = new THREE.Group();
    o.name = `group:${name}`;
    o.position.set(...g.at);
    o.rotation.set(...g.rot.map((d) => d * Math.PI / 180) as
      [number, number, number], "YXZ");
    groups.set(name, o);
    object.add(o);
  }
  for (const part of model.parts) {
    (part.group ? groups.get(part.group) ?? object : object)
      .add(mesh(part, art));
  }
  const box = new THREE.Box3();
  object.updateMatrixWorld(true);
  object.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.parent?.userData["stage"]) {
      box.expandByObject(o);
    }
  });
  const size = box.getSize(new THREE.Vector3());
  const k = MARKETING_FIT / Math.max(size.x, size.y, size.z);
  const centre = box.getCenter(new THREE.Vector3());
  const inner = new THREE.Group();
  inner.add(object);
  object.position.sub(centre);
  inner.scale.setScalar(k);
  const root = new THREE.Group();
  root.add(inner);
  return { root, object: inner, radius: size.length() * k / 2,
    size: size.multiplyScalar(k) };
}
