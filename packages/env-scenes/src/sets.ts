// Staged sets: four more worlds (oasis, creek, fort, gallery) from one
// small builder. A set is a table of parts (box, cylinder, cone,
// sphere) placed by region, so a new world costs a few lines of data.
// Parts take the finish, glow in the brand colour, or stay plain.
import type * as ThreeNs from "three";
import { finish, makeBase, skyDome } from "./base";
import { finishMaterial } from "./finishes";
import { rng } from "./random";
import type { EnvOptions, EnvScene, Three } from "./types";

type V = [number, number, number];
/** kind, count, x0, x1, z0, z1, w, h, d, colour, y, look, group, mode.
 * look: 0 plain, 1 takes the finish, 2 glows. mode: 0 scatter (mirrored
 * when the region is right of centre), 1 even line, 2 line both sides. */
type Part = [string, number, number, number, number, number, number,
  number, number, string, number, number, number, number];
interface SetSpec { sky: number; fog: [number, number]; back: string;
  parts: Part[]; go: V[]; at: V[] }

const P = (k: string, n: number, x0: number, x1: number, z0: number,
  z1: number, w: number, h: number, d: number, c: string, y = 0, l = 0,
  g = 0, m = 0): Part => [k, n, x0, x1, z0, z1, w, h, d, c, y, l, g, m];
const SAND = "#db8", WALL = "#fee";

export const SETS: Record<string, SetSpec> = {
  oasis: { sky: 1, fog: [30, 160], back: "", go: [[0, 4, 40], [-6, 3.5, 20],
    [6, 4, 6], [0, 5, -12]], at: [[0, 2, 0], [0, 2, -8], [0, 3, -8],
    [0, 3, -30]], parts: [P("b", 1, 0, 0, 0, 0, 260, 0.2, 260, "#eb7",
    -0.2), P("c", 1, 0, 0, -8, -8, 7, 0.1, 7, "#29b", 0, 1),
  P("c", 14, 10, 30, -40, 10, 0.3, 7, 0.3, "#753", 0, 0, 1),
  P("s", 14, 10, 30, -40, 10, 3.2, 1.1, 3.2, "#373", 7, 0, 1),
  ] },
  creek: { sky: 1, fog: [40, 190], back: "", go: [[0, 5, 60], [-4, 4, 30],
    [3, 5, 0], [0, 6, -40]], at: [[0, 2, 20], [0, 2, -10], [0, 3, -40],
    [0, 3, -80]], parts: [P("b", 1, 0, 0, 0, 0, 260, 0.2, 260, "#157",
    -0.4), P("b", 1, 32, 32, 0, 0, 40, 2, 260, "#db8", 0, 0, 0, 2),
  P("b", 12, 22, 28, -70, 20, 5, 9, 5, "#eca", 0, 0, 3),
  P("k", 12, 22, 28, -70, 20, 3.5, 3, 3.5, "#b85", 9, 0, 3),
  P("b", 8, -12, 12, -60, 30, 2.2, 0.9, 6.5, "#742", 0.1, 1, 4),
  P("k", 8, -12, 12, -60, 30, 0.9, 5, 0.9, "#eed", 1.5, 0, 4)] },
  fort: { sky: 1, fog: [40, 200], back: "", go: [[0, 4, 38], [-8, 5, 22],
    [8, 7, 10], [0, 9, -2]], at: [[0, 5, -20], [0, 5, -20], [0, 5, -18],
    [0, 4, -20]], parts: [P("b", 1, 0, 0, 0, 0, 260, 0.2, 260, SAND, -0.2),
  P("b", 1, 0, 0, -20, -20, 36, 8, 3, "#cb8", 0, 1),
  P("b", 1, 18, 18, -4, -4, 3, 8, 32, "#cb8", 0, 1, 0, 2),
  P("c", 2, 18, 18, -20, 12, 4.5, 13, 4.5, "#ca7", 0, 1, 0, 2)] },
  gallery: { sky: 0, fog: [14, 70], back: "#eee", go: [[0, 2.2, 30],
    [-2, 2.3, 14], [2, 2.2, -4], [0, 2.3, -20]], at: [[0, 2.2, 0],
    [0, 2.2, -16], [0, 2.2, -30], [0, 2.2, -30]], parts: [
    P("b", 1, 0, 0, 0, 0, 40, 0.2, 70, "#ddc", -0.2),
    P("b", 1, 0, 0, -30, -30, 40, 9, 0.4, WALL),
    P("b", 1, 20, 20, 0, 0, 0.4, 9, 70, WALL, 0, 0, 0, 2),
    P("b", 4, 6, 6, 10, -24, 1.4, 1.1, 1.4, "#eed", 0, 1, 0, 2),
    P("s", 4, 6, 6, 10, -24, 0.6, 0.6, 0.6, "A", 1.7, 1, 0, 2),
    P("b", 5, 19.6, 19.6, 12, -26, 0.1, 3, 2.4, "A", 2.2, 0, 0, 2)] },
};

const geometry = (T: Three, k: string, seg: number) => {
  const g = k === "b" ? new T.BoxGeometry(1, 1, 1)
    : k === "c" ? new T.CylinderGeometry(0.7, 1, 1, seg)
      : k === "k" ? new T.ConeGeometry(1, 1, seg)
        : new T.SphereGeometry(1, seg, seg >> 1);
  if (k !== "s") g.translate(0, 0.5, 0);
  return g;
};

/** Where the n instances of a part stand: x, z, yaw. */
function spots(p: Part, n: number, seed: number): V[] {
  const [, , x0, x1, z0, z1, , , , , , , g, m] = p;
  const r = rng(seed * 97 + g), out: V[] = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5;
    const a = r(), b = r(), c = r();
    out.push(m ? [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 0]
      : [(x0 > 0 && x1 > x0 ? (c < 0.5 ? -1 : 1) : 1)
        * (x0 + (x1 - x0) * a), z0 + (z1 - z0) * b, c * 6.28]);
  }
  return m === 2 ? [...out, ...out.map(([x, z, q]): V => [-x, z, q])] : out;
}

function fill(T: Three, p: Part, o: EnvOptions, seed: number):
  ThreeNs.InstancedMesh {
  const [k, n0, , , , , w, h, d, col, y, look] = p, phone = o.form === "phone";
  const n = phone && n0 > 6 ? Math.ceil(n0 / 2) : n0;
  const c = col === "A" ? o.accent ?? "#f92" : col;
  const mat = look === 1 ? finishMaterial(T, o.finish, c)
    : new T.MeshStandardMaterial({ color: c, roughness: 0.9,
      ...(look === 2 ? { emissive: c, emissiveIntensity: 0.9 } : {}) });
  const at = spots(p, n, seed);
  const mesh = new T.InstancedMesh(geometry(T, k, phone ? 10 : 24), mat,
    at.length);
  const q = new T.Quaternion(), r = rng(seed + p[12]);
  at.forEach(([x, z, yaw], i) => {
    const s = n > 1 && !p[13] ? 0.8 + r() * 0.4 : 1;
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), yaw);
    mesh.setMatrixAt(i, new T.Matrix4().compose(
      new T.Vector3(x, y * s, z), q, new T.Vector3(w * s, h * s, d * s)));
  });
  return mesh;
}

export function buildSet(T: Three, o: EnvOptions, id: string): EnvScene {
  const s = SETS[id]!, b = makeBase(T, o, s.fog[0], s.fog[1]);
  const dome = s.sky ? skyDome(T, b) : null;
  if (!dome) b.scene.background = new T.Color(s.back);
  s.parts.forEach((p) => b.scene.add(fill(T, p, o, o.seed ?? 1)));
  return finish(b, { family: id as never, path: { points: s.go, look: s.at },
    update: (t) => { if (dome) dome.uniforms["time"]!.value = t; } });
}
