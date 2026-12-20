// Terrain: desert dunes with rocky ridges, a heightfield built from
// seeded noise. The camera runs along a valley the noise leaves open.
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { fbm } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

const SIZE = 260;

/** Height at a point: ridged dunes, with the valley (x near 0) low. */
export function terrainHeight(seed: number, x: number, z: number): number {
  const dune = 1 - Math.abs(fbm(seed, x * 0.02, z * 0.02, 3) * 2 - 1);
  const rock = fbm(seed + 9, x * 0.05, z * 0.05, 4);
  const wall = Math.min(1, Math.abs(x) / 60);
  return (dune * 14 + rock * 6) * (0.15 + 0.85 * wall * wall);
}

export function buildTerrain(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 40, 240);
  const dome = skyDome(T, b);
  const n = detailFor(o.form ?? "desktop").grid;
  const g = new T.PlaneGeometry(SIZE, SIZE, n, n);
  g.rotateX(-Math.PI / 2);
  const seed = o.seed ?? 11, p = g.attributes["position"]!;
  const col = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const h = terrainHeight(seed, p.getX(i), p.getZ(i));
    p.setY(i, h);
    c.set(h > 13 ? "#8a5a3c" : h > 6 ? "#d9a566" : "#ecc88a");
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  g.computeVertexNormals();
  b.scene.add(new T.Mesh(g, new T.MeshStandardMaterial({
    vertexColors: true, roughness: 1, flatShading: false })));
  const path = { points: [[0, 9, 60], [4, 8, 20], [-4, 10, -20],
    [0, 12, -60]] as [number, number, number][],
  look: [[0, 6, 30], [0, 7, -10], [0, 9, -50], [0, 10, -100]] as
    [number, number, number][] };
  return finish(b, { family: "terrain", path,
    update: (s) => { dome.uniforms["time"]!.value = s; } });
}
