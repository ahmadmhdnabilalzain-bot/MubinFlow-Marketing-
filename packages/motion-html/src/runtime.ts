/** One animation: a pure function of time. `from` and `to` hold any of
 * opacity, x, y, scale, rotate (numbers) and wipe (0 to 1, a reveal
 * from the start edge of the element's reading direction). */
export type Props = {
  opacity?: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  wipe?: number;
  /** Blur in pixels. */
  blur?: number;
};

export type Ease = "linear" | "out" | "inOut" | "back" | "expo"
  | "inOutExpo" | "spring" | "smooth";

export type Anim = {
  sel: string;
  start: number;
  dur: number;
  from: Props;
  to: Props;
  ease?: Ease;
};

export function anim(
  sel: string,
  start: number,
  dur: number,
  from: Props,
  to: Props,
  ease: Ease = "out",
): Anim {
  return { sel, start, dur, from, to, ease };
}

/** Fade an element to nothing over `dur`, ending at `end`. */
export function fadeOut(sel: string, end: number, dur = 0.3): Anim {
  const from = { opacity: 1 };
  return anim(sel, end - dur, dur, from, { opacity: 0 }, "linear");
}

/** The browser side. It draws every frame from `t` alone, never from
 * the previous frame, as the HyperFrames seek protocol requires. The
 * text is plain JavaScript, with no library and no timers. */
export const runtimeScript = String.raw`
const EASE = {
  linear: (p) => p,
  out: (p) => 1 - Math.pow(1 - p, 4),
  inOut: (p) => (p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2),
  expo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inOutExpo: (p) => p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5
    ? Math.pow(2, 20 * p - 10) / 2 : (2 - Math.pow(2, -20 * p + 10)) / 2,
  spring: (p) => (p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(11 * p)),
  smooth: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  back: (p) => 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2),
};
const DEFAULTS = {
  opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, wipe: 1, blur: 0,
};
const els = new Map();
function nodes(sel) {
  if (!els.has(sel)) els.set(sel, Array.from(document.querySelectorAll(sel)));
  return els.get(sel);
}
function renderAt(t) {
  const state = new Map();
  for (const a of window.__anims) {
    const raw = (t - a.start) / a.dur;
    const p = Math.min(1, Math.max(0, raw));
    const k = EASE[a.ease || "out"](p);
    const keys = Object.keys(Object.assign({}, a.from, a.to));
    for (const el of nodes(a.sel)) {
      const cur = state.get(el) || { v: Object.assign({}, DEFAULTS), seen: {} };
      for (const key of keys) {
        if (raw < 0 && cur.seen[key]) continue;
        const f = a.from[key] ?? DEFAULTS[key];
        const g = a.to[key] ?? DEFAULTS[key];
        cur.v[key] = f + (g - f) * k;
        cur.seen[key] = true;
      }
      state.set(el, cur);
    }
  }
  for (const [el, st] of state) {
    const s = st.v;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.style.opacity = s.opacity;
    el.style.filter = s.blur > 0.05 ? "blur(" + s.blur + "px)" : "none";
    el.style.transform =
      "translate(" + s.x + "px," + s.y + "px) scale(" + s.scale +
      ") rotate(" + s.rotate + "deg)";
    const hide = ((1 - s.wipe) * 100).toFixed(3) + "%";
    el.style.clipPath = s.wipe >= 1 ? "none" :
      (rtl ? "inset(0 0 0 " + hide + ")" : "inset(0 " + hide + " 0 0)");
  }
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
renderAt(0);
`;
