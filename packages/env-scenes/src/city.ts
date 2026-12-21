// City: an avenue of towers in setbacks, instanced, with a ribbon of
// slow lights moving along the road. The camera flies down the avenue.
import type * as ThreeNs from "three";
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

const place = (T: Three, mesh: ThreeNs.InstancedMesh, i: number,
  x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
  const m = new T.Matrix4().compose(new T.Vector3(x, y, z),
    new T.Quaternion(), new T.Vector3(sx, sy, sz));
  mesh.setMatrixAt(i, m);
};

export function buildCity(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 30, 210);
  const dome = skyDome(T, b);
  const n = detailFor(o.form ?? "desktop").shapes, r = rng(o.seed ?? 7);
  const night = b.lighting.sunElevation < 0 ? 1 : 0;
  const ground = new T.Mesh(new T.PlaneGeometry(400, 400),
    new T.MeshStandardMaterial({ color: night ? "#14181f" : "#9aa3ad",
      roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  const towers = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ roughness: 0.55, metalness: 0.2,
      emissive: o.accent ?? "#2b3fff", emissiveIntensity: night * 0.18 }),
    n * 2);
  const c = new T.Color();
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
    const j = i * 2 + (side > 0 ? 1 : 0), h = 8 + r() * 46;
    const w = 4 + r() * 5;
    place(T, towers, j, side * (9 + w / 2 + r() * 8), h / 2,
      30 - i / n * 230, w, h, w);
    towers.setColorAt(j, c.setHSL(0.58, 0.12 + r() * 0.1,
      (night ? 0.16 : 0.5) + r() * 0.18));
  }
  const cars = new T.InstancedMesh(new T.BoxGeometry(1.2, 0.5, 2.4),
    new T.MeshStandardMaterial({ color: o.accent ?? "#2b3fff",
      emissive: o.accent ?? "#2b3fff", emissiveIntensity: 0.5 }), n);
  b.scene.add(ground, towers, cars);
  const path = { points: [[0, 14, 40], [2, 11, 0], [-2, 18, -60],
    [0, 26, -130]] as [number, number, number][],
  look: [[0, 10, 0], [0, 12, -50], [0, 18, -110], [0, 20, -180]] as
    [number, number, number][] };
  const lane = (i: number, s: number) => ((i / n * 230 + s * 6) % 230);
  const drive = (s: number) => {
    for (let i = 0; i < n; i++)
      place(T, cars, i, (i % 2 ? 2.2 : -2.2), 0.4, 30 - lane(i, s), 1, 1, 1);
    cars.instanceMatrix.needsUpdate = true;
    dome.uniforms["time"]!.value = s;
  };
  drive(0);
  return finish(b, { family: "city", path, update: drive });
}
