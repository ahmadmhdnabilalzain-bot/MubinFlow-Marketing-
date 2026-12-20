// Water and coast: a wave grid moved each frame, a sand shelf that
// shelves into it, the dome overhead and a buoy in the brand colour.
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { rng } from "./random";
import { hourOf } from "./time";
import type { EnvOptions, EnvScene, Three } from "./types";

const mixDeep = (night: number): string => night > 0.5 ? "#06102a"
  : "#0b5d8f";

export function buildCoast(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 30, 200);
  const dome = skyDome(T, b);
  const d = detailFor(o.form ?? "desktop");
  const sea = new T.PlaneGeometry(400, 400, d.grid, d.grid);
  sea.rotateX(-Math.PI / 2);
  const night = b.lighting.sunElevation < 0 ? 1 : 0;
  const water = new T.Mesh(sea, new T.MeshStandardMaterial({
    color: mixDeep(night), roughness: 0.18, metalness: 0.15 }));
  const base = Float32Array.from(sea.attributes["position"]!.array);
  b.scene.add(water, sandShelf(T, d.grid, hourOf(o.time)));
  const buoy = new T.Mesh(new T.SphereGeometry(0.7, 20, 12),
    new T.MeshStandardMaterial({ color: o.accent ?? "#ff5a36",
      emissive: o.accent ?? "#ff5a36", emissiveIntensity: night * 0.8 }));
  buoy.position.set(4 + rng(o.seed ?? 3)() * 3, 0, -24);
  b.scene.add(buoy);
  const path = { points: [[-8, 4, 12], [-2, 3, 0], [3, 2.4, -14],
    [6, 2, -30]] as [number, number, number][],
  look: [[2, 0, -20], [4, 0.5, -34], [6, 1, -50], [8, 2, -70]] as
    [number, number, number][] };
  const wave = (x: number, z: number, s: number) =>
    Math.sin(x * 0.18 + s * 1.1) * 0.35 + Math.cos(z * 0.23 + s * 0.8)
    * 0.3 + Math.sin((x + z) * 0.07 + s * 0.4) * 0.5;
  return finish(b, { family: "coast", path, update: (s) => {
    const p = sea.attributes["position"]!;
    for (let i = 0; i < p.count; i++)
      p.setY(i, wave(base[i * 3]!, base[i * 3 + 2]!, s));
    p.needsUpdate = true;
    sea.computeVertexNormals();
    buoy.position.y = wave(buoy.position.x, buoy.position.z, s) + 0.2;
    dome.uniforms["time"]!.value = s;
  } });
}

function sandShelf(T: Three, grid: number, hour: number) {
  const g = new T.PlaneGeometry(140, 70, Math.round(grid / 2), 12);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes["position"]!;
  for (let i = 0; i < p.count; i++)
    p.setY(i, -1.2 + (p.getZ(i) + 35) / 70 * 2.6 - 0.4);
  g.computeVertexNormals();
  const tint = hour > 6 && hour < 18 ? "#e6cfa0" : "#8a7a60";
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: tint,
    roughness: 1 }));
  m.position.set(-30, 0, 38);
  return m;
}
