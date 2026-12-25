// Mounting a cursor on a stage: a canvas over the stage draws it. Rules
// (the same family as the shaders): reduced motion, a touch screen or a
// low-power hint -> nothing is drawn and the native pointer stays; the
// frame budget trips when frames run long -> the cursor is removed and
// the native pointer returns; a hidden tab -> no drawing. The native
// pointer is hidden only while the cursor is on screen.
import {
  nextFrame, stopFrame, ratio,
} from "../../../tools/lib/governor.mjs";
import { FrameBudget, lowPowerHint, readHints, type BudgetOptions,
  type Hints } from "@payroll/marketing-site-shaders";
import { marketingCursorDefaults, marketingCursorNormalise,
  marketingCursorSchemaFor } from "./schema";
import { MarketingTracker } from "./tracker";
import type { MarketingCursorDef, MarketingCursorInstance,
  MarketingCursorSettings, MarketingRect } from "./types";

export type MarketingCursorMode = "live" | "off";
export type MarketingCursorHints = Partial<Hints> & {
  coarsePointer?: boolean };
export type MarketingCursorMountOptions = {
  settings?: unknown;
  hints?: MarketingCursorHints;
  budget?: BudgetOptions;
  /** Elements the cursor reacts to; default links, buttons, [data-cursor]. */
  hoverSelector?: string;
  seed?: number;
};
export type MarketingCursorMounted = {
  readonly mode: MarketingCursorMode;
  readonly reason: string | null;
  readonly frames: number;
  update: (settings: unknown) => void;
  stop: () => void;
};

const HOVER = "a,button,[data-cursor]";
/** Nothing goes on moving by itself for longer than this. */
const REST_S = 4.5;

export function marketingCursorOffReason(h: MarketingCursorHints):
  string | null {
  if (h.reducedMotion) return "reduced-motion";
  if (h.coarsePointer) return "touch";
  const hint: Hints = { webgl: true, reducedMotion: false };
  for (const [k, v] of Object.entries(h)) if (v !== undefined)
    (hint as Record<string, unknown>)[k] = v;
  if (lowPowerHint(hint)) return "low-power";
  return null;
}

function fit(stage: HTMLElement, cv: HTMLCanvasElement, dpr: number): void {
  const r = stage.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}

function hoverOf(stage: HTMLElement, e: PointerEvent,
  sel: string): MarketingRect | null {
  const el = (e.target as Element | null)?.closest?.(sel);
  if (!el || !stage.contains(el)) return null;
  const a = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  return { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
}

export function marketingMountCursorDef(stage: HTMLElement,
  def: MarketingCursorDef,
  opts: MarketingCursorMountOptions = {}): MarketingCursorMounted {
  const schema = marketingCursorSchemaFor(def);
  let s: MarketingCursorSettings = marketingCursorNormalise(schema,
    opts.settings ?? marketingCursorDefaults(schema));
  const hints: MarketingCursorHints = { ...readHints(globalThis as never,
    true), coarsePointer: globalThis.matchMedia?.("(pointer: coarse)")
    .matches ?? false, ...opts.hints };
  const why = marketingCursorOffReason(hints);
  const state = { mode: "live" as MarketingCursorMode,
    reason: why, frames: 0 };
  if (why) {
    state.mode = "off";
    return { get mode() { return state.mode; },
      get reason() { return state.reason; }, frames: 0,
      update: () => undefined, stop: () => undefined };
  }
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  // Labels are placed from their left edge, also on a right-to-left page.
  cv.setAttribute("dir", "ltr");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;"
    + "pointer-events:none;z-index:2147483000";
  const placed = stage.style.position;
  if (getComputedStyle(stage).position === "static")
    stage.style.position = "relative";
  stage.append(cv);
  const g = cv.getContext("2d")!;
  const rect0 = stage.getBoundingClientRect();
  const tr = new MarketingTracker(rect0.width, rect0.height);
  const make = (): MarketingCursorInstance => { const r = stage
    .getBoundingClientRect(); return def.create({ s, w: r.width,
    h: r.height, seed: opts.seed ?? 1, stage }); };
  let inst = make();
  const budget = new FrameBudget(opts.budget);
  const native = stage.style.cursor;
  let raf = 0, stopped = false, hidden = false, touched = 0;
  const sel = opts.hoverSelector ?? HOVER;
  const pos = (e: PointerEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const on = (t: string, f: (e: PointerEvent) => void): void =>
    stage.addEventListener(t, f as EventListener);
  const off = (t: string, f: (e: PointerEvent) => void): void =>
    stage.removeEventListener(t, f as EventListener);
  const now = (): number => performance.now() / 1000;
  const move = (e: PointerEvent): void => {
    if (e.pointerType === "touch") return;
    touched = now();
    tr.move(...pos(e), touched); tr.setHover(hoverOf(stage, e, sel));
    wake();
  };
  const down = (e: PointerEvent): void => {
    if (e.pointerType === "touch") return;
    touched = now(); tr.press(...pos(e), touched); wake();
  };
  const up = (): void => tr.release();
  const leave = (): void => { tr.leave(); tr.setHover(null); };
  const showNative = (): void => { stage.style.cursor = native; };
  const give = (): void => {
    hidden = true; raf = 0; showNative(); inst.dispose?.();
  };
  const tick = (ms: number): void => {
    raf = 0;
    if (stopped) return;
    const r = stage.getBoundingClientRect();
    tr.w = r.width; tr.h = r.height;
    fit(stage, cv, ratio(Number(s["maxDpr"])));
    const dpr = cv.width / Math.max(1, r.width);
    const f = tr.frame(ms / 1000);
    if (!s["paused"]) inst.step?.({ ...f, dt: f.dt * Number(s["speed"]) });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    inst.draw(g, f);
    state.frames++;
    if (inst.replaces) stage.style.cursor = f.inside ? "none" : native;
    if (s["budget"] && budget.frame(ms) === "tripped") {
      state.mode = "off"; state.reason = "slow";
      g.clearRect(0, 0, cv.width, cv.height); give(); return;
    }
    // a still or departed pointer: what moves on its own comes to rest
    if (ms / 1000 - touched >= REST_S) return;
    if (f.inside || inst.alive?.() === true) wake();
  };
  const wake = (): void => {
    if (!raf && !stopped && !hidden && !document.hidden)
      raf = nextFrame(tick);
  };
  const vis = (): void => {
    budget.setHidden(document.hidden);
    // a frame already asked for is not drawn once the page is hidden
    if (document.hidden) { stopFrame(raf); raf = 0; }
    wake();
  };
  // a new box or pixel ratio while the pointer rests: drawn again once
  const boxed = typeof ResizeObserver === "function"
    ? new ResizeObserver(() => wake()) : null;
  boxed?.observe(stage);
  globalThis.addEventListener?.("resize", wake);
  // Less motion asked for while the page is open: the cursor goes.
  const calm = opts.hints?.reducedMotion === undefined
    ? globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") : null;
  const settle = (): void => {
    if (!calm?.matches || hidden || stopped) return;
    stopFrame(raf); state.mode = "off";
    state.reason = "reduced-motion"; cv.remove(); give();
  };
  calm?.addEventListener?.("change", settle);
  on("pointermove", move); on("pointerdown", down);
  on("pointerup", up); on("pointerleave", leave);
  document.addEventListener("visibilitychange", vis);
  return {
    get mode() { return state.mode; },
    get reason() { return state.reason; },
    get frames() { return state.frames; },
    update(next) {
      s = marketingCursorNormalise(schema, next);
      // Given up for good: nothing is put back on the page.
      if (hidden || stopped) return;
      inst.dispose?.(); inst = make(); wake();
    },
    stop() {
      stopped = true; stopFrame(raf); cv.remove(); showNative();
      boxed?.disconnect();
      globalThis.removeEventListener?.("resize", wake);
      if (!hidden) inst.dispose?.();
      stage.style.position = placed;
      calm?.removeEventListener?.("change", settle);
      off("pointermove", move); off("pointerdown", down);
      off("pointerup", up); off("pointerleave", leave);
      document.removeEventListener("visibilitychange", vis);
    },
  };
}
