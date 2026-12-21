// Skyline: a deep avenue of slim towers of our own invention, stepped
// and set back, standing on dark still water. The towers take the
// finish (glass, chrome, satin...) and the rig's rim edges them.
import type * as ThreeNs from "three";
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { finishMaterial } from "./finishes";
import { rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

const TONES = ["#c9ced6", "#aab3c0", "#e3e0d9", "#8e99a8"];

export function buildSkyline(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 40, 260);
  const dome = skyDome(T, b);
  const n = detailFor(o.form ?? "desktop").shapes, r = rng(o.seed ?? 9);
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1),
    finishMaterial(T, o.finish, "#ffffff"), n * 2);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, z = 30 - (i / n) * 190;
    const x = side * (14 + r() * 26), h = 14 + r() * 58 * (1 - i / n * 0.4);
    const w = 5 + r() * 6;
    tower(T, mesh, i * 2, [x, h / 2, z], [w, h, w]);
    tower(T, mesh, i * 2 + 1, [x, h + 3, z], [w * 0.6, 6 + r() * 6,
      w * 0.6]);
    mesh.setColorAt(i * 2, new T.Color(TONES[i % TONES.length]!));
    mesh.setColorAt(i * 2 + 1, new T.Color(o.accent ?? "#2b3fff")
      .lerp(new T.Color("#ffffff"), 0.82));
  }
  b.scene.add(mesh, water(T, b.lighting.horizon));
  const path = { points: [[0, 9, 60], [3, 14, 20], [-3, 24, -30],
    [0, 36, -90]] as [number, number, number][],
  look: [[0, 14, 0], [0, 22, -50], [0, 26, -100], [0, 30, -150]] as
    [number, number, number][] };
  return finish(b, { family: "skyline", path,
    update: (s) => { dome.uniforms["time"]!.value = s; } });
}

function tower(T: Three, mesh: ThreeNs.InstancedMesh, i: number,
  at: number[], s: number[]): void {
  mesh.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(...at as
    [number, number, number]), new T.Quaternion(), new T.Vector3(...s as
    [number, number, number])));
}

function water(T: Three, tint: string): ThreeNs.Mesh {
  const w = new T.Mesh(new T.PlaneGeometry(500, 500, 1, 1),
    new T.MeshStandardMaterial({ color: tint, roughness: 0.08,
      metalness: 0.4 }));
  w.rotation.x = -Math.PI / 2;
  return w;
}
