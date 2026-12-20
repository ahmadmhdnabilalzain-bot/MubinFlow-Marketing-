// Sky and space: the dome (gradient, sun, clouds, stars), a deck of
// soft cloud puffs the camera climbs through, and a haze floor.
import { finish, makeBase, skyDome } from "./base";
import { detailFor } from "./budget";
import { rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

export function buildSky(T: Three, o: EnvOptions): EnvScene {
  const b = makeBase(T, o, 40, 220);
  const dome = skyDome(T, b);
  const d = detailFor(o.form ?? "desktop");
  const count = d.clouds * 8, r = rng(o.seed ?? 7);
  const puff = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2),
    new T.MeshStandardMaterial({ color: b.lighting.sunIntensity > 0.5
      ? "#ffffff" : "#8d9ac8", roughness: 1, flatShading: false }), count);
  const m = new T.Matrix4(), q = new T.Quaternion();
  for (let i = 0; i < count; i++) {
    const at = new T.Vector3((r() - 0.5) * 120, r() * 30 - 8, -r() * 140);
    const s = new T.Vector3(6 + r() * 9, 2 + r() * 3, 5 + r() * 6);
    puff.setMatrixAt(i, m.compose(at, q, s));
  }
  b.scene.add(puff);
  const path = { points: [[0, 6, 20], [-6, 12, -10], [4, 20, -50],
    [0, 26, -90]] as [number, number, number][],
  look: [[0, 8, 0], [0, 15, -40], [2, 22, -80], [0, 28, -130]] as
    [number, number, number][] };
  return finish(b, { family: "sky", path, update: (s) => {
    dome.uniforms["time"]!.value = s;
    puff.position.x = Math.sin(s * 0.05) * 3;
  } });
}
