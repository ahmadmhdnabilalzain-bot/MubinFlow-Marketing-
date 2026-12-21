// Studio: a seamless sweep, a low plinth and one turned vessel under
// two softbox panels. The product stage for a hero: the vessel takes
// the finish, so one world shows matte clay, satin, lacquer or chrome.
import type * as ThreeNs from "three";
import { finish, makeBase } from "./base";
import { finishMaterial } from "./finishes";
import type { EnvOptions, EnvScene, Three } from "./types";

/** The vessel's outline, base to lip, as lathe points. */
const PROFILE: [number, number][] = [[0, 0], [1.1, 0], [1.3, 0.35],
  [1.05, 1.1], [0.62, 1.8], [0.5, 2.3], [0.62, 2.6], [0.56, 2.7],
  [0.4, 2.62], [0, 2.4]];

function sweep(T: Three, colour: string): ThreeNs.Mesh {
  const s = new T.Shape();
  s.moveTo(-40, 0); s.lineTo(8, 0);
  s.quadraticCurveTo(14, 0, 14, 6); s.lineTo(14, 30);
  s.lineTo(-40, 30); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 90, bevelEnabled: false,
    curveSegments: 10 });
  g.translate(0, 0, -45);
  g.rotateY(Math.PI / 2);
  return new T.Mesh(g, new T.MeshStandardMaterial({ color: colour,
    roughness: 0.9, side: T.DoubleSide }));
}

function panel(T: Three, at: [number, number, number],
  w: number, h: number): ThreeNs.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ color: "#ffffff", side: T.DoubleSide,
      fog: false }));
  m.position.set(...at);
  m.lookAt(0, 1.4, 0);
  return m;
}

export function buildStudio(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 14, 70);
  const phone = o.form === "phone";
  b.scene.background = new T.Color(b.lighting.horizon);
  const back = sweep(T, b.lighting.horizon);
  back.rotation.y = -Math.PI / 2;
  const plinth = new T.Mesh(new T.CylinderGeometry(2, 2.1, 0.5,
    phone ? 24 : 64), new T.MeshStandardMaterial({ color: "#d8d4cc",
    roughness: 0.6 }));
  plinth.position.y = 0.25;
  const vessel = new T.Mesh(new T.LatheGeometry(PROFILE.map(([x, y]) =>
    new T.Vector2(x, y)), phone ? 24 : 72), finishMaterial(T, o.finish,
    o.accent ?? "#c9a45c"));
  vessel.position.y = 0.5;
  b.scene.add(back, plinth, vessel, panel(T, [-7, 5, 5], 4, 7),
    panel(T, [8, 4, 3], 3, 6));
  const path = { points: [[0, 2.6, 9], [4, 3, 6.5], [6, 2.4, 2],
    [3, 3.4, -1]] as [number, number, number][],
  look: [[0, 1.6, 0], [0, 1.7, 0], [0, 1.6, 0], [0, 1.5, 0]] as
    [number, number, number][] };
  return finish(b, { family: "studio", path, update: (s) => {
    vessel.rotation.y = s * 0.35;
  } });
}
