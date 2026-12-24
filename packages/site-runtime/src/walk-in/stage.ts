// The scene at work: at rest it answers the pointer; on the way in the
// camera travels until the screen covers the page's picture.
import { Raycaster, Vector2 } from "three";
import { leafMotion } from "./motion";
import { arrivalPose, projectPoint, type Pose, type Rect,
  type Viewport } from "./pose";
import { oneLeaf, restCamera } from "./rest";
import { orbit, place } from "./rig";
import { step, type Trip } from "./trip";
import { buildScene, type Built, type SceneFiles } from "./view";

export interface StageOptions extends SceneFiles {
  calm: boolean;
  /** Where the folio may stand, in canvas pixels. */
  slot(): Rect;
  /** Name plates follow their leaf: canvas pixels. */
  plate(leaf: number, x: number, y: number, turn: number): void;
  /** Whether the outer leaves open as the visitor arrives. */
  folded: boolean;
}

interface State {
  view: Viewport;
  facing: number;
  hovered: number | null;
  inside: boolean;
  trip: Trip | null;
  frames: number;
  raf: number;
  last: number;
  shown: Pose | null;
}

function plates(o: StageOptions, b: Built, s: State): void {
  b.leaves.forEach((l, i) => {
    const f = l.surface;
    // under the middle of the leaf, the same distance for each
    const under = l.recess - f.height / 2 + 0.85;
    const on = (along: number) => projectPoint([0, 1, 2].map((k) =>
      f.centre[k]! + f.right[k]! * along - f.up[k]! * under) as
      [number, number, number], s.shown!, s.view, b.view.fov);
    const [ax, ay] = on(-1), [bx, by] = on(1);
    o.plate(i, ...on(0), Math.atan2(by - ay, bx - ax));
  });
}

/** Returns one frame's drawing and the loop that keeps it going. */
function animator(o: StageOptions, b: Built, s: State) {
  const rest = restCamera(o.calm, b.view);
  const motion = leafMotion(b.leaves, o.calm, o.folded);
  const pointer = new Vector2(), eased = new Vector2();
  function camera(dt: number, now: number): Pose {
    // one movement at a time: the lean holds while a leaf answers
    if (s.hovered === null) eased.lerp(pointer, 0.06);
    // a very slow drift, until there is a pointer to lean with
    const sway = o.calm || pointer.lengthSq() ? 0 :
      Math.sin(now / 3600) * 0.018;
    const still = rest(o.slot(), s.view, b.leaves[s.facing]!.surface);
    const seen = orbit(still, sway - eased.x * 0.12, eased.y * 0.03);
    const trip = s.trip;
    if (!trip) return seen;
    const at = step(trip, dt, seen);
    b.leaves[trip.leaf]!.open(trip.t);
    if (at.over) {
      s.trip = null;
      s.inside = trip.dir === 1;
      queueMicrotask(trip.done);
    }
    return at.pose;
  }
  function loop(now: number): void {
    const dt = Math.min(64, now - (s.last || now));
    s.last = now;
    motion(dt, { facing: s.facing, hovered: s.hovered,
      travelling: s.trip?.leaf ?? null, inside: s.inside,
      middle: oneLeaf(s.view) });
    s.shown = camera(dt, now);
    place(b.camera, s.shown);
    b.renderer.render(b.scene, b.camera);
    s.frames += 1;
    plates(o, b, s);
    // nothing to draw while the page covers the scene, nor, with
    // reduced motion, while nothing changes
    s.raf = (s.inside || o.calm) && !s.trip ? 0 : requestAnimationFrame(loop);
  }
  const wake = (): void => {
    if (s.raf) return;
    s.last = 0;
    s.raf = requestAnimationFrame(loop);
  };
  return { wake, pointer, through: motion.through };
}

// the canvas scrolls away with the opening: window to canvas
const top = (o: StageOptions): number =>
  o.canvas.getBoundingClientRect().top;

/** The pointer: a little sway, and which leaf is under it. */
function pointing(o: StageOptions, b: Built, s: State, sway: Vector2) {
  const ndc = (x: number, y: number) => new Vector2(
    (x / s.view.width) * 2 - 1, 1 - ((y - top(o)) / s.view.height) * 2);
  return {
    point(x: number, y: number): void {
      const at = ndc(x, y);
      if (!o.calm) sway.set(at.x, -at.y);
    },
    pick(x: number, y: number): number | null {
      const ray = new Raycaster();
      ray.setFromCamera(ndc(x, y), b.camera);
      const i = b.leaves.findIndex((l) =>
        ray.intersectObject(l.group, true).length > 0);
      return i === -1 ? null : i;
    },
  };
}

/** The walks in and out. */
function walking(o: StageOptions, b: Built, s: State, wake: () => void) {
  const walk = (leaf: number, rect: Rect, dir: 1 | -1, from: number) =>
    new Promise<void>((done) => {
      // the screen covers the top of the page's picture, at its width
      const face = b.leaves[leaf]!.surface;
      const end = arrivalPose(face, { x: rect.x, y: rect.y - top(o),
        w: rect.w, h: rect.w * face.height / face.width }, s.view,
        b.view.fov);
      s.trip = { leaf, t: from, dir, end, done };
      wake();
    });
  return {
    /** Travels until the leaf's screen covers `rect`. */
    enter(leaf: number, rect: Rect, instant: boolean): Promise<void> {
      s.facing = leaf; s.hovered = null; s.inside = false;
      return walk(leaf, rect, 1,
        instant || o.calm ? 1 : s.trip?.t ?? 0);
    },
    leave(leaf: number, rect: Rect): Promise<void> {
      const from = o.calm ? 0 : s.trip?.t ?? 1;
      s.inside = false;
      return walk(leaf, rect, -1, from);
    },
  };
}

export async function createStage(o: StageOptions) {
  const b = await buildScene(o);
  const s: State = { view: { width: 1, height: 1 }, facing: 0,
    hovered: null, inside: false, trip: null, frames: 0, raf: 0,
    last: 0, shown: null };
  const { wake, pointer, through } = animator(o, b, s);
  return {
    ...pointing(o, b, s, pointer),
    ...walking(o, b, s, wake),
    resize(width: number, height: number): void {
      s.view = { width, height };
      b.renderer.setSize(width, height, false);
      b.camera.aspect = width / height;
      b.camera.updateProjectionMatrix();
      wake();
    },
    face(leaf: number): void { s.facing = leaf; s.hovered = null; wake(); },
    hover(leaf: number | null): void { s.hovered = leaf; wake(); },
    /** For the proof: what the scene is doing. */
    state: () => ({ inside: s.inside, frames: s.frames,
      travelling: s.trip !== null, facing: s.facing, hovered: s.hovered,
      memory: { ...b.renderer.info.memory },
      drawn: { ...b.renderer.info.render },
      leaves: b.leaves.map((l, i) => ({ scale: l.group.scale.x,
        turn: l.group.quaternion.angleTo(l.turned),
        screen: through(i) })) }),
    destroy() {
      cancelAnimationFrame(s.raf);
      return b.destroy();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
