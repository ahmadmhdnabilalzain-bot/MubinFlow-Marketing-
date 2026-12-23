// Pictures spawn along the pointer path and fade away behind it. The
// decisions (when to spawn, which picture, where it lands) are pure
// functions the tests drive; `mountImageTrail` wires them to the DOM.
// A mouse drops a picture every `gap` pixels; a touch screen has no
// hover path, so a tap throws a short fan of pictures instead. Reduced
// motion shows no trail at all.
import type { Env } from "../../capabilities";
import { watchMotion } from "../../interact/motion";
import { checkClientImages } from "./client-images";
import { makePool, type Pool } from "./pool";

export interface Spawn { x: number; y: number; index: number; tilt: number }
export interface TrailOptions {
  /** Most pictures alive at once: the pool cap. */
  cap?: number;
  /** Pointer travel in px between two pictures. */
  gap?: number;
  /** Picture edge in px. */
  size?: number;
  /** How long a picture lives, in ms. */
  life?: number;
  /** Pictures a tap throws on a touch screen. */
  tapCount?: number;
}
export type TrailMode = "off" | "path" | "tap";

/** Reduced motion: off. A touch screen: tap. Else: path. */
export function trailMode(env: Env, pointerType = "mouse"): TrailMode {
  if (env.reducedMotion) return "off";
  return env.coarsePointer || pointerType === "touch" ? "tap" : "path";
}

export interface Trail {
  /** A pointer move: a picture to place, or none yet. */
  move: (x: number, y: number) => Spawn | null;
  /** A tap: the fan of pictures to place. */
  tap: (x: number, y: number) => Spawn[];
  reset: () => void;
}

export function makeTrail(count: number, o: TrailOptions = {}): Trail {
  const gap = o.gap ?? 90, fan = o.tapCount ?? 4;
  let last: { x: number; y: number } | null = null, n = 0;
  const spawn = (x: number, y: number): Spawn => {
    const index = n % count;
    n++;
    return { x, y, index, tilt: ((n * 37) % 17) - 8 };
  };
  return {
    move(x, y) {
      if (!last) { last = { x, y }; return null; }
      if (Math.hypot(x - last.x, y - last.y) < gap) return null;
      last = { x, y };
      return spawn(x, y);
    },
    tap(x, y) {
      const out: Spawn[] = [];
      for (let i = 0; i < fan; i++) {
        const a = (i / fan) * Math.PI * 2 + n;
        out.push(spawn(x + Math.cos(a) * 28 * i, y + Math.sin(a) * 28 * i));
      }
      return out;
    },
    reset() { last = null; },
  };
}

export interface ImageTrail {
  dispose: () => void;
  /** Slots ever made: never above the cap. */
  made: () => number;
  mode: TrailMode;
}

/** Mounts the trail on `host`. Null for reduced motion or a refusal. */
export function mountImageTrail(host: HTMLElement, urls: readonly string[],
  env: Env, o: TrailOptions = {}): ImageTrail | null {
  const ok = checkClientImages(urls);
  if (!ok.ok) throw new Error(ok.why);
  const mode = trailMode(env);
  if (mode === "off") return null;
  const size = o.size ?? 150, life = o.life ?? 900;
  const trail = makeTrail(ok.urls.length, o);
  const pool = slots(host, o.cap ?? 12, size);
  const place = (s: Spawn) => {
    const el = pool.take(), r = host.getBoundingClientRect();
    el.src = ok.urls[s.index]!;
    el.getAnimations().forEach((a) => a.cancel());
    el.style.left = `${s.x - r.left - size / 2}px`;
    el.style.top = `${s.y - r.top - size / 2}px`;
    el.animate([
      { opacity: 0, transform: `rotate(${s.tilt}deg) scale(0.6)` },
      { opacity: 1, transform: `rotate(${s.tilt}deg) scale(1)`, offset: 0.2 },
      { opacity: 0, transform: `rotate(${s.tilt}deg) scale(0.9)` },
    ], { duration: life, easing: "ease-out", fill: "both" });
  };
  let calm = false;
  const move = (e: PointerEvent) => {
    if (calm) return;
    if (trailMode(env, e.pointerType) !== "path") return;
    const s = trail.move(e.clientX, e.clientY);
    if (s) place(s);
  };
  const down = (e: PointerEvent) => {
    if (!calm && trailMode(env, e.pointerType) === "tap") {
      trail.tap(e.clientX, e.clientY).forEach(place);
    }
  };
  const leave = () => trail.reset();
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointerleave", leave);
  const unwatch = watchMotion(host.ownerDocument?.defaultView, (on) => {
    calm = on; trail.reset();
    if (on) pool.all().forEach((el) =>
      el.getAnimations().forEach((a) => a.cancel()));
  });
  return {
    mode, made: () => pool.made(),
    dispose() {
      unwatch();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
      pool.all().forEach((el) => el.remove());
    },
  };
}

function slots(host: HTMLElement, cap: number, size: number):
Pool<HTMLImageElement> {
  return makePool(cap, () => {
    const el = host.ownerDocument.createElement("img");
    el.alt = "";
    el.decoding = "async";
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, {
      position: "absolute", width: `${size}px`, height: `${size}px`,
      objectFit: "cover", pointerEvents: "none", opacity: "0",
      borderRadius: "6px", willChange: "transform, opacity",
    });
    host.appendChild(el);
    return el;
  });
}
