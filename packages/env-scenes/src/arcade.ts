<<<<<<< HEAD
// Arcade: a long colonnade of pointed arches in pale stone, with warm
// lamps between the pillars. The camera walks down the aisle.
import type * as ThreeNs from "three";
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import type { EnvOptions, EnvScene, Three } from "./types";

/** A pointed arch as one flat outline pushed out a little: the face of
 * the arch is the outer curve, the opening the inner one. */
function archGeometry(T: Three): ThreeNs.ExtrudeGeometry {
  const sh = new T.Shape();
  sh.moveTo(-6.4, 0);
  sh.quadraticCurveTo(-6.4, 6, 0, 8.4);
  sh.quadraticCurveTo(6.4, 6, 6.4, 0);
  sh.lineTo(5.5, 0);
  sh.quadraticCurveTo(5.5, 5.3, 0, 7.4);
  sh.quadraticCurveTo(-5.5, 5.3, -5.5, 0);
  sh.closePath();
  return new T.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false,
    curveSegments: 8 });
}

const at = (T: Three, m: ThreeNs.InstancedMesh, i: number, x: number,
  y: number, z: number, sx = 1, sy = 1, sz = 1): void => {
  m.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(x, y, z),
    new T.Quaternion(), new T.Vector3(sx, sy, sz)));
};

export function buildArcade(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 20, 150);
  const dome = skyDome(T, b);
  const bays = Math.round(detailFor(o.form ?? "desktop").shapes / 6) + 4;
  const night = b.lighting.sunElevation < 0 ? 1 : 0;
  const stone = new T.MeshStandardMaterial({ color: "#d8cdb6",
    roughness: 0.9 });
  const pillars = new T.InstancedMesh(new T.BoxGeometry(1.2, 7, 1.2), stone,
    bays * 2);
  const arches = new T.InstancedMesh(archGeometry(T), stone, bays);
  const lamps = new T.InstancedMesh(new T.BoxGeometry(0.4, 0.8, 0.4),
    new T.MeshStandardMaterial({ color: "#f7c948", emissive: o.accent
      ?? "#f7c948", emissiveIntensity: 0.4 + night * 1.4 }), bays * 2);
  for (let i = 0; i < bays; i++) {
    const z = 20 - i * 9;
    at(T, pillars, i * 2, -6, 3.5, z); at(T, pillars, i * 2 + 1, 6, 3.5, z);
    at(T, arches, i, 0, 7, z - 0.55);
    at(T, lamps, i * 2, -5.2, 4.2, z - 4.5);
    at(T, lamps, i * 2 + 1, 5.2, 4.2, z - 4.5);
  }
  const floor = new T.Mesh(new T.PlaneGeometry(40, bays * 9 + 40),
    new T.MeshStandardMaterial({ color: "#a89a82", roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 20 - bays * 4.5;
  b.scene.add(floor, pillars, arches, lamps);
  const end = 20 - bays * 9;
  const path = { points: [[0, 3.2, 28], [0.6, 3.4, 20 - bays * 3],
    [-0.6, 3.4, 20 - bays * 6], [0, 3.6, end + 6]] as
    [number, number, number][],
  look: [[0, 4, 10], [0, 4, 20 - bays * 4], [0, 4, 20 - bays * 7],
    [0, 4, end - 20]] as [number, number, number][] };
  return finish(b, { family: "arcade", path, update: (s) => {
    dome.uniforms["time"]!.value = s;
    (lamps.material as ThreeNs.MeshStandardMaterial).emissiveIntensity =
      0.4 + night * 1.4 + Math.sin(s * 3) * 0.05;
=======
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
>>>>>>> origin/claude/magical-wright-yhgtbn
  } });
}
