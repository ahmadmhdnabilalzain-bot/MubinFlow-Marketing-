// Ticket tear. A perforation runs down the ticket near the start edge.
// Drag down it and the stub rips away with a jagged edge; let go past
// the half way and it finishes, let go sooner and it knits back. The
// stub may turn and drop, but only as far as the container allows.
import type { Env } from "../../capabilities";
import { damp } from "../../interact/math";
import { frameLoop, makeBudget } from "../../interact/budget";
import {
  asButton, dragged, ensurePositioned, keyHandler, listen, makeLayer,
} from "./events";
import {
  clamp, confine, isRtl, mirror, polygon, seeded, type Pose, type Pt,
  type Rect, type Size,
} from "./geometry";

export const TEAR_FINISH = 0.5;
const STEPS = 24;

/** Sideways wobble of the torn edge, one number per step, repeatable. */
export function tearEdge(steps: number, amp: number, seed: number): number[] {
  const rnd = seeded(seed);
  return Array.from({ length: steps + 1 }, (_, i) =>
    i === 0 ? 0 : (rnd() * 2 - 1) * amp);
}

/** How a drag of `dy` pixels down the ticket maps to a tear fraction. */
export const tearProgress = (dy: number, h: number): number =>
  h > 0 ? clamp(dy / h, 0, 1) : 0;

/** Where a release leaves the tear: finished past the mark, else open. */
export const tearRest = (p: number): number => p >= TEAR_FINISH ? 1 : 0;

export interface TearShapes { stub: Pt[]; body: Pt[] }

/** The two pieces of the ticket, cut along the torn part of the line. */
export function tearShapes(s: Size, perf: number, p: number,
  edge: number[], rtl: boolean): TearShapes {
  const yEnd = clamp(p, 0, 1) * s.h;
  const line: Pt[] = [];
  for (let i = 0; i < edge.length; i++) {
    const y = i * s.h / (edge.length - 1);
    if (y > yEnd) break;
    line.push({ x: perf + edge[i]!, y });
  }
  line.push({ x: perf, y: yEnd });
  const stub = [{ x: 0, y: 0 }, ...line, { x: perf, y: s.h },
    { x: 0, y: s.h }];
  const body = [...line, { x: perf, y: s.h }, { x: s.w, y: s.h },
    { x: s.w, y: 0 }, { x: perf + (edge[0] ?? 0), y: 0 }];
  return { stub: mirror(stub, s.w, rtl), body: mirror(body, s.w, rtl) };
}

/** Where the stub would like to go once torn, before confinement. */
export function stubWish(p: number, s: Size, rtl: boolean): Pose {
  const dir = rtl ? 1 : -1;
  return { dx: dir * s.w * 0.18 * p, dy: s.h * 0.35 * p,
    deg: dir * 14 * p };
}

/** The stub's pose after the container has had its say. */
export function stubPose(p: number, perf: number, s: Size, rtl: boolean,
  container: Rect, origin: { left: number; top: number }): Pose {
  const left = rtl ? origin.left + s.w - perf : origin.left;
  const piece = { left, top: origin.top, w: perf, h: s.h };
  return confine(piece, stubWish(p, s, rtl), container);
}

export interface TearOptions {
  dir?: "ltr" | "rtl"; container?: HTMLElement; perforation?: number;
  seed?: number;
}
export interface Tear {
  progress: () => number;
  set: (p: number) => void;
  toggle: () => void;
  dispose: () => void;
}

const STUB_CSS = "position:absolute;transform-origin:0 100%;margin:0;";

export function mountTear(el: HTMLElement, env: Env,
  o: TearOptions = {}): Tear {
  const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
  const size = (): Size => ({ w: el.offsetWidth, h: el.offsetHeight });
  const perfAt = () => size().w * (o.perforation ?? 0.25);
  const edge = tearEdge(STEPS, 3, o.seed ?? 7);
  const layer = makeLayer(STUB_CSS, "tearStub");
  layer.appendChild(cloneStub(el));
  const host = el.parentElement;
  if (!host) throw new Error("tear: the ticket needs a parent element");
  ensurePositioned(host);
  host.insertBefore(layer, el.nextSibling);
  const unbutton = asButton(el);
  // the tear is dragged down: the browser must not take that to scroll
  const touch = el.style.touchAction;
  if (!env.reducedMotion) {
    el.style.touchAction = layer.style.touchAction = "pan-x";
  }
  let p = 0, goal = 0;
  const draw = () => {
    const s = size(), sh = tearShapes(s, perfAt(), p, edge, rtl);
    el.style.clipPath = polygon(sh.body);
    Object.assign(layer.style, { left: `${el.offsetLeft}px`,
      top: `${el.offsetTop}px`, width: `${s.w}px`, height: `${s.h}px` });
    layer.style.clipPath = polygon(sh.stub);
    const pose = poseNow(el, o.container, p, perfAt(), s, rtl);
    layer.style.transform = `translate(${pose.dx}px, ${pose.dy}px) ` +
      `rotate(${pose.deg}deg)`;
    el.dataset.tear = p.toFixed(2);
    el.setAttribute("aria-pressed", String(p >= 1));
  };
  const loop = frameLoop((_, dt) => {
    p = damp(p, goal, dt, 90);
    if (Math.abs(p - goal) < 0.005) p = goal;
    draw();
    return p !== goal;
  }, makeBudget(3), () => { p = goal; draw(); });
  const go = (q: number, now: boolean) => {
    goal = clamp(q, 0, 1);
    if (now || env.reducedMotion) { p = goal; draw(); } else loop.wake();
  };
  const toggle = () => go(goal >= 1 ? 0 : 1, false);
  const drag = dragDown(el, env, size, () => p, go);
  const off = listen(el, {
    ...drag,
    keydown: keyHandler(toggle, () => go(0, false)),
    click: () => { if (env.reducedMotion) toggle(); },
  });
  const offStub = listen(layer, { ...drag,
    click: () => { if (env.reducedMotion) toggle(); } });
  draw();
  return {
    progress: () => p, set: (q) => go(q, true), toggle,
    dispose() {
      loop(); off(); offStub(); layer.remove(); el.style.clipPath = "";
      unbutton(); delete el.dataset.tear;
      el.style.touchAction = touch;
    },
  };
}

/** Pointer drag down the ticket; letting go finishes or knits back. */
function dragDown(el: HTMLElement, env: Env, size: () => Size,
  now: () => number, go: (q: number, immediate: boolean) => void) {
  let id = -1, x0 = 0, y0 = 0, held = false;
  const up = (e: PointerEvent) => {
    if (id !== e.pointerId) return;
    id = -1; held = false;
    go(tearRest(now()), false);
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };
  return {
    pointerdown(e: PointerEvent) {
      if (env.reducedMotion) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY;
    },
    pointermove(e: PointerEvent) {
      if (id !== e.pointerId) return;
      if (!held && dragged(e, x0, y0)) {
        held = true; el.setPointerCapture(id);
      }
      if (held) go(tearProgress(e.clientY - y0, size().h), true);
    },
    pointerup: up,
    pointercancel: up,
  };
}

/** A copy of the ticket for the stub, with nothing in it to collide. */
function cloneStub(el: HTMLElement): HTMLElement {
  const stub = el.cloneNode(true) as HTMLElement;
  stub.removeAttribute("id");
  stub.removeAttribute("tabindex");
  stub.style.margin = "0";
  stub.removeAttribute("role");
  stub.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  return stub;
}

/** The stub's pose now, measured against the container on screen. */
function poseNow(el: HTMLElement, container: HTMLElement | undefined,
  p: number, perf: number, s: Size, rtl: boolean): Pose {
  const c = (container ?? el.parentElement ?? el).getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return stubPose(p, perf, s, rtl,
    { left: c.left, top: c.top, w: c.width, h: c.height },
    { left: b.left, top: b.top });
}
