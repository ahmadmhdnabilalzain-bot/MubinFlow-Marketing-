// Abstract: a field of faceted shapes that drift and turn around the
// camera's path, lit from the hour, in a gradient from the brand colour.
import type * as ThreeNs from "three";
import { finish, makeBase } from "./base";
import { detailFor } from "./budget";
import { finishMaterial } from "./finishes";
import { rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

interface Shape { x: number; y: number; z: number; s: number;
  spin: number; phase: number }

export function buildAbstract(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 25, 90);
  b.scene.background = new T.Color(b.lighting.zenith);
  const accent = new T.Color(o.accent ?? "#2b3fff");
  const n = detailFor(o.form ?? "desktop").shapes, r = rng(o.seed ?? 5);
  const mesh = new T.InstancedMesh(new T.OctahedronGeometry(1, 0),
    o.finish ? finishMaterial(T, o.finish, "#ffffff")
      : new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0.4 }), n);
  const shapes: Shape[] = [], hsl = { h: 0, s: 0, l: 0 };
  accent.getHSL(hsl);
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, rad = 3 + r() * 9;
    shapes.push({ x: Math.cos(a) * rad, y: (r() - 0.5) * 9,
      z: 8 - i / n * 70, s: 0.3 + r() * 1.1, spin: 0.2 + r(),
      phase: r() * 6.28 });
    mesh.setColorAt(i, new T.Color().setHSL(
      (hsl.h + r() * 0.12) % 1, hsl.s, 0.35 + r() * 0.3));
  }
  b.scene.add(mesh);
  const place = pose(T, shapes, mesh, o.rtl);
  place(0);
  const path = { points: [[0, 0, 12], [1, 1, -8], [-1, 0.5, -28],
    [0, 0, -46]] as [number, number, number][],
  look: [[0, 0, -10], [0, 0.5, -30], [0, 0, -50], [0, 0, -70]] as
    [number, number, number][] };
  return finish(b, { family: "abstract", path, update: place });
}

function pose(T: Three, shapes: Shape[], mesh: ThreeNs.InstancedMesh,
  rtl?: boolean) {
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const sc = new T.Vector3(), at = new T.Vector3();
  return (s: number) => {
    shapes.forEach((p, i) => {
      e.set(s * p.spin, s * p.spin * 0.7 + p.phase, 0);
      q.setFromEuler(e);
      at.set((rtl ? -p.x : p.x), p.y + Math.sin(s * 0.6 + p.phase) * 0.6,
        p.z);
      mesh.setMatrixAt(i, m.compose(at, q, sc.setScalar(p.s)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}
