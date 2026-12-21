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
  } });
}
