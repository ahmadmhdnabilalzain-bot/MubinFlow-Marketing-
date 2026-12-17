// Small helpers every model uses. Models sit on y = 0, in metres.
import crypto from 'node:crypto';
import * as THREE from 'three';
import * as RBG from 'three/addons/geometries/RoundedBoxGeometry.js';

const cache = new Map();

/** A named PBR material; `tex` picks a procedural map (textures.mjs). */
export function mat(colour, metal = 0, rough = 0.5, o = {}) {
  const key = [colour, metal, rough, o.tex, o.emit, o.alpha].join('|');
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: colour,
    metalness: metal,
    roughness: rough,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (o.emit) {
    m.emissive = new THREE.Color(o.emit);
    m.emissiveIntensity = o.emitK ?? 1;
  }
  if (o.alpha !== undefined) {
    m.transparent = true;
    m.opacity = o.alpha;
  }
  const id = crypto.createHash('sha1').update(key).digest('hex').slice(0, 8);
  m.name = `mf-${id}`;
  m.userData.tex = o.tex;
  cache.set(key, m);
  return m;
}

export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}

export const box = (w, h, d, r = 0.004, seg = 2) =>
  new RBG.RoundedBoxGeometry(w, h, d, seg, r);
/** A plain 12-triangle box, for windows and repeated small parts. */
export const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, seg = 32) =>
  new THREE.CylinderGeometry(rt, rb, h, seg);
export const sph = (r, seg = 32) =>
  new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2));
export const torus = (r, t, seg = 48, tube = 16) =>
  new THREE.TorusGeometry(r, t, tube, seg);

/** Surface of revolution from [radius, height] pairs. */
export function lathe(points, seg = 48) {
  const v = points.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(v, seg);
}

/** Tube along a list of [x, y, z] points. */
export function tube(points, r, seg = 64, closed = false) {
  const v = points.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(v, closed);
  return new THREE.TubeGeometry(curve, seg, r, 12, closed);
}

/** A group with the given children added. */
export function group(...children) {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

/** A round or square display plinth, top at height h. */
export function plinth(h, r, material, square = false) {
  const geo = square ? box(r * 2, h, r * 2, 0.006) : cyl(r, r, h, 48);
  return mesh(geo, material, [0, h / 2, 0]);
}

/** Move a group so its lowest point is y = 0 and it is centred. */
export function grounded(g) {
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  g.position.x -= (b.min.x + b.max.x) / 2;
  g.position.z -= (b.min.z + b.max.z) / 2;
  g.position.y -= b.min.y;
  return group(g);
}

/** A catalogue item: id, name, family, tags and its build function. */
export const asItem = (id, name, family, tags, build) => ({
  id,
  name,
  family,
  tags,
  build,
});
