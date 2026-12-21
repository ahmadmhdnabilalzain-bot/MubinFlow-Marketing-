// Arcade: a courtyard colonnade of pointed arches that repeat into
// depth over a tiled floor. Light falls along the row and the arches
// fade into the fog, so the eye is led to the far end. The arches take
// the finish; the tiles pick up the brand colour.
import type * as ThreeNs from "three";
import { finish, makeBase } from "./base";
import { detailFor } from "./budget";
import { finishMaterial } from "./finishes";
import type { EnvOptions, EnvScene, Three } from "./types";

const SPAN = 5.2, GAP = 6.5, TALL = 7;

/** One bay: a wall with a pointed arch cut through it. */
function bay(T: Three): ThreeNs.ExtrudeGeometry {
  const s = new T.Shape(), h = new T.Path(), a = SPAN / 2;
  s.moveTo(-GAP / 2, 0); s.lineTo(GAP / 2, 0); s.lineTo(GAP / 2, TALL);
  s.lineTo(-GAP / 2, TALL); s.closePath();
  h.moveTo(-a, 0); h.lineTo(-a, 3.6);
  h.quadraticCurveTo(-a, 5.2, 0, 6.2);
  h.quadraticCurveTo(a, 5.2, a, 3.6); h.lineTo(a, 0); h.closePath();
  s.holes.push(h);
  return new T.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false,
    curveSegments: 10 });
}

function floor(T: Three, accent: string, tone: string): ThreeNs.Mesh {
  const g = new T.PlaneGeometry(GAP * 3, 160, 3, 40);
  g.rotateX(-Math.PI / 2);
  const col = new Float32Array(g.attributes["position"]!.count * 3);
  const a = new T.Color(accent).lerp(new T.Color(tone), 0.7);
  const t = new T.Color(tone);
  for (let i = 0; i < col.length / 3; i++)
    ((Math.floor(i / 4) + i) % 2 ? a : t).toArray(col, i * 3);
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true,
    roughness: 0.55 }));
}

export function buildArcade(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 12, 90);
  const n = Math.max(6, detailFor(o.form ?? "desktop").clouds * 3);
  b.scene.background = new T.Color(b.lighting.fog);
  const mesh = new T.InstancedMesh(bay(T), finishMaterial(T, o.finish,
    "#e8dccb"), n * 2);
  const m = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1,
    1, 1), at = new T.Vector3();
  for (let i = 0; i < n * 2; i++) {
    const side = i % 2 ? 1 : -1;
    at.set(side * (GAP * 1.5), 0, 12 - Math.floor(i / 2) * GAP);
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), side * Math.PI / 2);
    mesh.setMatrixAt(i, m.compose(at, q, one));
  }
  b.scene.add(mesh, floor(T, o.accent ?? "#2b3fff", "#e9e1d3"));
  const path = { points: [[0, 2.2, 14], [0.6, 2.4, 2], [-0.6, 2.6, -12],
    [0, 2.8, -28]] as [number, number, number][],
  look: [[0, 3, -6], [0, 3, -20], [0, 3, -34], [0, 3, -48]] as
    [number, number, number][] };
  return finish(b, { family: "arcade", path, update: (s) => {
    mesh.position.y = Math.sin(s * 0.3) * 0.01;
  } });
}
