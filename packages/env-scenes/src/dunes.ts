// Dunes: slow wind-made sand, crescent ridges with a steep lee side
// and fine ripples, seen low under a long sun. The camera skims the
// troughs. A different world from "terrain": no rock, no valley wall.
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { fbm } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

const SIZE = 240;

/** Sand height at a point: sawtooth ridges bent by noise, then ripples. */
export function duneHeight(seed: number, x: number, z: number): number {
  const bend = fbm(seed, x * 0.012, z * 0.012, 3) * 9;
  const phase = (z * 0.045 + bend + x * 0.012) % 1;
  const ridge = phase < 0.7 ? phase / 0.7 : (1 - phase) / 0.3;
  const swell = 0.45 + fbm(seed + 3, x * 0.02, z * 0.02, 2);
  const ripple = Math.sin(x * 0.9 + fbm(seed, x * 0.1, z * 0.1, 2) * 4)
    * 0.06;
  return ridge * 7 * swell + ripple;
}

export function buildDunes(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 40, 230);
  const dome = skyDome(T, b);
  const n = detailFor(o.form ?? "desktop").grid;
  const g = new T.PlaneGeometry(SIZE, SIZE, n, n);
  g.rotateX(-Math.PI / 2);
  const seed = o.seed ?? 21, p = g.attributes["position"]!;
  const col = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const h = duneHeight(seed, p.getX(i), p.getZ(i));
    p.setY(i, h);
    c.set(h > 5 ? "#f0cf9c" : h > 2.4 ? "#e2b67c" : "#cf9d66");
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  g.computeVertexNormals();
  b.scene.add(new T.Mesh(g, new T.MeshStandardMaterial({
    vertexColors: true, roughness: 1 })));
  const path = { points: [[0, 6, 70], [-5, 5, 30], [4, 6, -10],
    [0, 7, -55]] as [number, number, number][],
  look: [[0, 4, 30], [2, 4, -10], [0, 5, -50], [0, 6, -95]] as
    [number, number, number][] };
  return finish(b, { family: "dunes", path,
    update: (s) => { dome.uniforms["time"]!.value = s; } });
}
