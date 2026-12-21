// Ribbons: six long bands that ripple through the camera's path, each
// a step along the brand colour's hue. Abstract, calm and wide.
import type * as ThreeNs from "three";
import { finish, makeBase } from "./base";
import { detailFor } from "./budget";
import type { EnvOptions, EnvScene, Three } from "./types";

const COUNT = 6, LEN = 90;

export function buildRibbons(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 25, 110);
  b.scene.background = new T.Color(b.lighting.zenith);
  const rows = Math.round(detailFor(o.form ?? "desktop").grid / 2);
  const accent = new T.Color(o.accent ?? "#2b3fff");
  const hsl = { h: 0, s: 0, l: 0 };
  accent.getHSL(hsl);
  const bands: { mesh: ThreeNs.Mesh; base: Float32Array; k: number }[] = [];
  for (let i = 0; i < COUNT; i++) {
    const g = new T.PlaneGeometry(3.2, LEN, 2, rows);
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({
      color: new T.Color().setHSL((hsl.h + i * 0.04) % 1, hsl.s * 0.8,
        0.35 + i * 0.05), side: T.DoubleSide, roughness: 0.4,
      metalness: 0.3 }));
    mesh.position.set((i - COUNT / 2) * 2.4, (i % 3) * 1.6 - 1.6, -LEN / 2);
    mesh.rotation.y = (i - 2.5) * 0.12;
    bands.push({ mesh, k: i,
      base: Float32Array.from(g.attributes["position"]!.array) });
    b.scene.add(mesh);
  }
  const wave = (s: number) => bands.forEach(({ mesh, base, k }) => {
    const p = mesh.geometry.attributes["position"]!;
    for (let v = 0; v < p.count; v++) {
      const y = base[v * 3 + 1]!;
      p.setZ(v, Math.sin(y * 0.18 + s * 0.8 + k) * 2.2
        + Math.cos(y * 0.07 - s * 0.5 + k * 2) * 1.4);
    }
    p.needsUpdate = true; mesh.geometry.computeVertexNormals();
  });
  wave(0);
  const path = { points: [[0, 1, 14], [1, 0.5, -10], [-1, 1.5, -34],
    [0, 1, -58]] as [number, number, number][],
  look: [[0, 0, -10], [0, 0.5, -30], [0, 0.5, -50], [0, 0, -80]] as
    [number, number, number][] };
  return finish(b, { family: "ribbons", path, update: wave });
}
