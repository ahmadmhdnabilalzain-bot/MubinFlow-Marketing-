// The scene at work: at rest it answers the pointer; on the way in the
// camera travels until the screen covers the page's picture.
import {
  ACESFilmicToneMapping, Color, PerspectiveCamera, Raycaster, Scene,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { freeAll, loadFolio, type Leaf } from "./model";
import { floor, keyLight, studioLight } from "./studio";
import { arrivalPose, projectPoint, type Pose, type Rect,
  type Viewport } from "./pose";
import { ease, mixPose, orbit, place } from "./rig";

const FOV = 28, TRAVEL_MS = 1150;

export interface StageOptions {
  canvas: HTMLCanvasElement;
  glb: ArrayBuffer;
  screens: string[];
  colours: { ink: string; accent: string };
  pixelRatio: number;
  calm: boolean;
  /** Where the folio may stand, in window pixels. */
  slot(): Rect;
  /** Name plates follow their leaf: window pixels. */
  plate(leaf: number, x: number, y: number): void;
}

export async function createStage(o: StageOptions) {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true,
    powerPreference: "high-performance" });
  renderer.setPixelRatio(o.pixelRatio);
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  scene.background = new Color(o.colours.ink);
  scene.environment = studioLight(renderer);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const { root, leaves } = await loadFolio(o.glb, o.screens,
    o.colours.accent, aniso);
  const ground = floor(root, o.colours.ink);
  scene.add(root, keyLight(), ground);
  const mirrored = leaves.map((_, i) => ground.getObjectByName(`leaf${i}`)!);
  const camera = new PerspectiveCamera(FOV, 1, 0.05, 80);
  let view: Viewport = { width: 1, height: 1 };
  let facing = 0, hovered: number | null = null, raf = 0, last = 0;
  let trip: { leaf: number; t: number; dir: 1 | -1; end: Pose;
    done(): void } | null = null;
  let inside = false;
  const pointer = new Vector2(), eased = new Vector2();
  const lift = leaves.map(() => 0), dim = leaves.map(() => 1);
  let pan: number | null = null;

  const narrow = () => view.width / view.height < 0.9;

  /** Rest: the whole folio on a wide window, one leaf on a phone. */
  function rest(): Pose {
    const slot = o.slot(), one = narrow();
    const x = leaves[facing]!.surface.centre[0];
    const goal = one ? x : x * 0.08;
    pan = pan === null || o.calm ? goal : pan + (goal - pan) * 0.09;
    const w = one ? 2.15 : 6.4, h = 2.1;
    const k = Math.min(slot.w / w, slot.h / h);
    const rect = { x: slot.x + (slot.w - w * k) / 2,
      y: slot.y + (slot.h - h * k) / 2, w: w * k, h: h * k };
    return arrivalPose({ centre: [pan, 0.93, 0], right: [1, 0, 0],
      up: [0, 1, 0], normal: [0, 0, 1], width: w, height: h },
    rect, view, FOV);
  }

  function settle(dt: number): void {
    const k = 1 - Math.exp(-dt / 140);
    leaves.forEach((l, i) => {
      const on = hovered === i || (hovered === null && facing === i);
      const goal = trip || inside ? 0 : hovered === i ? 1 : on ? 0.35 : 0;
      lift[i]! += (goal - lift[i]!) * k;
      const light = trip?.leaf === i || hovered === null ? 1 :
        hovered === i ? 1 : 0.38;
      dim[i]! += ((hovered === null && !trip && facing !== i ? 0.82 : light)
        - dim[i]!) * k;
      pose(l, lift[i]!, o.calm ? 0 : 1);
      mirrored[i]!.position.copy(l.group.position);
      mirrored[i]!.quaternion.copy(l.group.quaternion);
      l.screen.material.color.setScalar(dim[i]!);
    });
  }

  function pose(l: Leaf, up: number, move: number): void {
    const n = l.surface.normal;
    l.group.position.copy(l.home)
      .addScaledVector(new Vector3(...n), up * 0.16 * move);
    l.group.rotation.y = l.yaw * (1 - 0.3 * up * move);
  }

  function labels(): void {
    leaves.forEach((l, i) => {
      const s = l.surface;
      const at = [0, 1, 2].map((k) => s.centre[k]! - s.up[k]! *
        (l.recess / 2 + 0.17)) as [number, number, number];
      o.plate(i, ...projectPoint(at, shown, view, FOV));
    });
  }

  let shown: Pose;
  function draw(now: number): void {
    const dt = Math.min(64, now - (last || now));
    last = now;
    settle(dt);
    eased.lerp(pointer, 0.06);
    const sway = o.calm ? 0 : Math.sin(now / 3600) * 0.018;
    shown = orbit(rest(), sway - eased.x * 0.07, 0.045 + eased.y * 0.025);
    if (trip) shown = travel(dt, shown);
    place(camera, shown);
    renderer.render(scene, camera);
    labels();
  }

  function travel(dt: number, from: Pose): Pose {
    const t = trip!;
    t.t = Math.min(1, Math.max(0, t.t + (t.dir * dt) / TRAVEL_MS));
    const mixed = mixPose(from, t.end, ease(t.t));
    if (t.t === (t.dir === 1 ? 1 : 0)) {
      trip = null;
      inside = t.dir === 1;
      queueMicrotask(t.done);
    }
    return mixed;
  }

  const loop = (now: number): void => {
    draw(now);
    // nothing to draw while the page covers the scene
    raf = inside && !trip ? 0 : requestAnimationFrame(loop);
  };
  const wake = (): void => {
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  };

  function end(leaf: number, rect: Rect): Pose {
    return arrivalPose(leaves[leaf]!.surface, rect, view, FOV);
  }

  return {
    resize(width: number, height: number): void {
      view = { width, height };
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      wake();
    },
    face(leaf: number): void { facing = leaf; wake(); },
    hover(leaf: number | null): void { hovered = leaf; wake(); },
    point(x: number, y: number): void {
      if (!o.calm) pointer.set((x / view.width) * 2 - 1,
        (y / view.height) * 2 - 1);
    },
    pick(x: number, y: number): number | null {
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2((x / view.width) * 2 - 1,
        1 - (y / view.height) * 2), camera);
      const i = leaves.findIndex((l) =>
        ray.intersectObject(l.group, true).length > 0);
      return i === -1 ? null : i;
    },
    /** Travels until the leaf's screen covers `rect`. */
    enter(leaf: number, rect: Rect, instant: boolean): Promise<void> {
      facing = leaf; hovered = null; inside = false;
      return new Promise((done) => {
        trip = { leaf, t: instant || o.calm ? 1 : trip?.t ?? 0, dir: 1,
          end: end(leaf, rect), done };
        wake();
      });
    },
    leave(leaf: number, rect: Rect): Promise<void> {
      const from = o.calm ? 0 : trip ? trip.t : 1;
      inside = false;
      return new Promise((done) => {
        trip = { leaf, t: from, dir: -1, end: end(leaf, rect), done };
        wake();
      });
    },
    /** For the proof: how close the camera is to its end. */
    state: () => ({ inside, travelling: trip !== null, facing, hovered,
      memory: { ...renderer.info.memory } }),
    destroy(): typeof renderer.info.memory {
      cancelAnimationFrame(raf);
      freeAll(scene);
      scene.environment?.dispose();
      renderer.dispose();
      const left = { ...renderer.info.memory };
      renderer.forceContextLoss();
      return left;
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
