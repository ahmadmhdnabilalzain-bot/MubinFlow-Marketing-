import {
  Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, Quaternion, SphereGeometry, TorusKnotGeometry,
  Vector3,
} from "three";
import { noise3, rng } from "./rng";

export interface SculptureOptions {
  seed?: number;
  detail?: number;
  satellites?: number;
}

/** A pitted core, a knot ring and a drift of small spheres. */
export function makeSculpture(o: SculptureOptions = {}): Group {
  const seed = o.seed ?? 7;
  const g = new Group();
  g.name = "sculpture";
  const core = new IcosahedronGeometry(0.5, o.detail ?? 4);
  displace(core, seed);
  const pearl = new MeshStandardMaterial({
    name: "pearl", color: 0xe9e4f2, metalness: 0.9, roughness: 0.22,
  });
  g.add(named(new Mesh(core, pearl), "core"));
  const knot = new TorusKnotGeometry(0.85, 0.045, 220, 10, 2, 3);
  const ink = new MeshStandardMaterial({
    name: "ink", color: 0x1b1d3a, metalness: 0.4, roughness: 0.35,
  });
  g.add(named(new Mesh(knot, ink), "knot"));
  g.add(satellites(o.satellites ?? 64, seed, pearl));
  return g;
}

function named<T extends Mesh>(m: T, name: string): T {
  m.name = name;
  return m;
}

function displace(geo: IcosahedronGeometry, seed: number): void {
  const n = noise3(seed);
  const pos = geo.attributes["position"]!;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + 0.16 * n(v.x * 3, v.y * 3, v.z * 3)
      + 0.05 * n(v.x * 9, v.y * 9, v.z * 9);
    v.multiplyScalar(k);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
}

function satellites(count: number, seed: number, m: MeshStandardMaterial) {
  const r = rng(seed);
  const mesh = new InstancedMesh(new SphereGeometry(1, 12, 8), m, count);
  mesh.name = "satellites";
  const mat = new Matrix4();
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1);
    const d = 1.15 + r() * 0.6, s = 0.012 + r() * 0.03;
    const p = new Vector3(Math.sin(b) * Math.cos(a) * d,
      Math.cos(b) * d, Math.sin(b) * Math.sin(a) * d);
    mat.compose(p, new Quaternion(), new Vector3(s, s, s));
    mesh.setMatrixAt(i, mat);
  }
  return mesh;
}
