// Per-part hover on an exploded product: a ray picks one named part,
// that part glows inside a thin cage, every other part dims. A mouse
// hovers; a touch screen taps (a second tap on the same part lets go).
// Reduced motion keeps the glow steady: no pulse. Nothing here needs a
// GPU, so it is tested on a made model in node.
import {
  Box3, BoxGeometry, EdgesGeometry, LineBasicMaterial, LineSegments,
  Raycaster, Vector2, Vector3, type Camera, type Material, type Mesh,
  type Object3D,
} from "three";
import type { Part } from "./parts";

export interface HoverOptions {
  cage?: boolean; pulse?: boolean; dim?: number; colour?: string;
}
export interface Hover {
  /** Add this to the scene: the cage round the lit part. */
  cage: Object3D;
  /** The part under a point (normalised device coordinates), if any. */
  pick: (x: number, y: number, camera: Camera) => string | null;
  set: (name: string | null) => void;
  current: () => string | null;
  /** A tap: lights the part, or lets go when it is the lit one. */
  tap: (name: string | null) => string | null;
  /** Once a frame: moves the cage, steps the pulse. */
  tick: (seconds: number) => void;
  /** How strongly each part reads now: 1 when lit or idle, else dim. */
  levels: () => Record<string, number>;
  /** The glow level of the lit part (1 steady; swings when pulsing). */
  glow: () => number;
  dispose: () => void;
}

type Lit = Material & {
  emissive?: { setRGB: (r: number, g: number, b: number) => void };
};
interface Saved { m: Mesh; was: Material | Material[] }

const clone = (m: Material | Material[]): Material | Material[] =>
  Array.isArray(m) ? m.map((x) => x.clone()) : m.clone();
const list = (m: Material | Material[]): Lit[] =>
  (Array.isArray(m) ? m : [m]) as Lit[];

export function createHover(parts: Part[], o: HoverOptions = {}): Hover {
  const dim = Math.min(1, Math.max(0, o.dim ?? 0.28));
  const pulse = o.pulse !== false;
  const saved: Saved[] = [];
  const own = new Map<string, Mesh[]>();
  const base = new Map<Lit, number>();
  for (const part of parts) {
    const ms: Mesh[] = [];
    part.node.traverse((n) => {
      const m = n as Mesh;
      if (!m.isMesh || m.userData["outline"]) return;
      saved.push({ m, was: m.material });
      m.material = clone(m.material);     // never touch a shared material
      list(m.material).forEach((x) => base.set(x, x.opacity));
      ms.push(m);
    });
    own.set(part.name, ms);
  }
  const ray = new Raycaster();
  const cage = new LineSegments(new EdgesGeometry(new BoxGeometry(1, 1, 1)),
    new LineBasicMaterial({ color: o.colour ?? "#ffffff" }));
  cage.visible = false;
  cage.userData["hoverCage"] = true;
  cage.frustumCulled = false;
  let at: string | null = null, level = 1;

  const paint = () => {
    for (const part of parts) {
      const lit = at === part.name, plain = at === null || lit;
      const g = lit ? 0.3 * level : 0;
      for (const m of own.get(part.name) ?? []) {
        for (const x of list(m.material)) {
          const op = base.get(x) ?? 1;
          x.transparent = x.transparent || !plain;
          x.opacity = plain ? op : op * dim;
          x.emissive?.setRGB(g, g, g);
        }
      }
    }
    cage.visible = at !== null && o.cage !== false;
  };
  const box = new Box3(), size = new Vector3(), mid = new Vector3();
  const place = () => {
    const p = parts.find((q) => q.name === at);
    if (!p) return;
    box.setFromObject(p.node);
    if (box.isEmpty()) { cage.visible = false; return; }
    box.getSize(size).multiplyScalar(1.04);
    box.getCenter(mid);
    cage.position.copy(mid);
    cage.scale.set(Math.max(size.x, 1e-4), Math.max(size.y, 1e-4),
      Math.max(size.z, 1e-4));
  };
  const set = (name: string | null) => {
    at = name !== null && own.has(name) ? name : null;
    level = 1;
    paint();
    place();
  };
  return {
    cage,
    pick: (x, y, camera) => {
      ray.setFromCamera(new Vector2(x, y), camera);
      let best: { d: number; name: string } | null = null;
      for (const part of parts) {
        const hit = ray.intersectObjects(own.get(part.name) ?? [], false)[0];
        if (hit && (!best || hit.distance < best.d)) {
          best = { d: hit.distance, name: part.name };
        }
      }
      return best ? best.name : null;
    },
    set, current: () => at,
    tap: (name) => { set(name === at ? null : name); return at; },
    tick: (s) => {
      if (at === null) return;
      level = pulse ? 1 + 0.5 * Math.sin(s * 4) : 1;
      paint();
      place();
    },
    levels: () => Object.fromEntries(parts.map((p) =>
      [p.name, at === null || at === p.name ? 1 : dim])),
    glow: () => level,
    dispose: () => {
      for (const s of saved) {
        list(s.m.material).forEach((x) => x.dispose());
        s.m.material = s.was;
      }
      cage.removeFromParent();
      cage.geometry.dispose();
      (cage.material as LineBasicMaterial).dispose();
    },
  };
}
