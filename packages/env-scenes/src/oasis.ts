// Oasis: a dune bowl round a still pool, with date palms that sway.
// The camera circles in over the dunes and settles by the water.
import type * as ThreeNs from "three";
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { fbm, rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

const bowl = (seed: number, x: number, z: number): number => {
  const d = Math.hypot(x, z - 10);
  const rim = Math.min(1, Math.max(0, (d - 14) / 40));
  return (fbm(seed, x * 0.03, z * 0.03, 3) * 16 - 3) * rim * rim;
};

export function buildOasis(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 35, 220);
  const dome = skyDome(T, b);
  const d = detailFor(o.form ?? "desktop"), seed = o.seed ?? 13;
  const g = new T.PlaneGeometry(240, 240, d.grid, d.grid);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes["position"]!;
  for (let i = 0; i < p.count; i++)
    p.setY(i, bowl(seed, p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const pool = new T.Mesh(new T.CircleGeometry(12, 28),
    new T.MeshStandardMaterial({ color: "#1d7f8c", roughness: 0.1,
      metalness: 0.2 }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, -0.6, 10);
  const palms = Math.max(8, Math.round(d.shapes / 4)), r = rng(seed);
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(0.18, 0.3, 1,
    6), new T.MeshStandardMaterial({ color: "#6b4a2b", roughness: 1 }),
  palms);
  const crowns = new T.InstancedMesh(new T.ConeGeometry(2.6, 1.4, 7),
    new T.MeshStandardMaterial({ color: "#3f6b32", roughness: 0.9 }), palms);
  const spots = Array.from({ length: palms }, (_, i) => {
    const a = i / palms * Math.PI * 2 + r() * 0.4, rad = 14 + r() * 5;
    return { x: Math.cos(a) * rad, z: 10 + Math.sin(a) * rad,
      h: 6 + r() * 4, ph: r() * 6.28 };
  });
  const sway = (s: number) => pose(T, spots, trunks, crowns, s, o.rtl);
  sway(0);
  b.scene.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: "#e0bd86",
    roughness: 1 })), pool, trunks, crowns);
  const path = { points: [[-60, 22, 70], [-30, 14, 50], [-10, 7, 32],
    [6, 5, 26]] as [number, number, number][],
  look: [[0, 2, 10], [0, 2, 10], [0, 3, 10], [4, 4, 8]] as
    [number, number, number][] };
  return finish(b, { family: "oasis", path, update: (s) => {
    sway(s); dome.uniforms["time"]!.value = s; } });
}

function pose(T: Three, spots: { x: number; z: number; h: number;
  ph: number }[], trunks: ThreeNs.InstancedMesh,
crowns: ThreeNs.InstancedMesh, s: number, rtl?: boolean): void {
  const q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1);
  spots.forEach((p, i) => {
    const tilt = Math.sin(s * 0.7 + p.ph) * 0.05, x = rtl ? -p.x : p.x;
    e.set(tilt, 0, tilt * 0.6); q.setFromEuler(e);
    trunks.setMatrixAt(i, new T.Matrix4().compose(
      new T.Vector3(x, p.h / 2 - 0.6, p.z), q, new T.Vector3(1, p.h, 1)));
    crowns.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(
      x + tilt * p.h, p.h - 0.2, p.z), q, one));
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
}
