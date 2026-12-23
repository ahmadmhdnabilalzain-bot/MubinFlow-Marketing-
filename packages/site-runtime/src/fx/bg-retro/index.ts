// Live retro backgrounds for a hero: CRT glass, radar scope, glyph
// rain and Bayer-dither field. Each draws from one loop angle on the
// shader library's clock, so it repeats with no seam, and each has a
// poster frame for the still tier. No WebGL2 or a data saver gives no
// plan (the page keeps its CSS gradient); reduced motion gives one
// still frame. A frame that runs long steps the resolution down.
import type { Env } from "../../capabilities";
import { frameLoop, makeBudget, type Budget } from "../../interact/budget";
import { watchSize } from "../../interact/resize";
import { tierFor } from "../../shaders/fallback";
import {
  LOOP_SECONDS, POSTER_PHASE, RETRO_KINDS, phaseAt, settingsOf,
  type RetroKind, type RetroSettings, type RetroWant,
} from "./common";
import { CRT_FRAGMENT } from "./crt";
import { DITHER_FRAGMENT } from "./dither";
import { GLYPH_FRAGMENT } from "./glyphs";
import { makeRunner, type Extra } from "./gl";
import { RADAR_FRAGMENT, RADAR_UNIFORMS, blipLit } from "./radar";

export * from "./common";
export { CRT_FRAGMENT } from "./crt";
export { DITHER_FRAGMENT, bayerGlsl } from "./dither";
export { GLYPH_FRAGMENT } from "./glyphs";
export {
  RADAR_FRAGMENT, RADAR_UNIFORMS, blipCount, blipData, blipLit,
} from "./radar";

export const FRAGMENTS: Record<RetroKind, string> = {
  crt: CRT_FRAGMENT, radar: RADAR_FRAGMENT,
  glyphs: GLYPH_FRAGMENT, dither: DITHER_FRAGMENT,
};
// Extra uniforms a kind needs beyond the shared ones.
const extraOf = (s: RetroSettings): Extra => s.kind !== "radar" ? {} : {
  vec3: RADAR_UNIFORMS,
  frame: { name: "u_lit", fn: (a) => blipLit(a, s.x) },
};
// Render pixels per CSS pixel: backgrounds are soft, so draw fewer.
export const SCALE = { full: 0.75, phone: 0.5, floor: 0.25 };

export interface RetroPlan {
  kind: RetroKind;
  tier: "full" | "phone";
  still: boolean;          // reduced motion: one frame, no loop
  scale: number;           // render pixels per CSS pixel
  settings: RetroSettings; // cell is already in render pixels
}

const render = (s: RetroSettings, scale: number): RetroSettings =>
  ({ ...s, cell: Math.max(2, Math.round(s.cell * scale)) });

export function planBgRetro(env: Env, want: RetroWant): RetroPlan | null {
  if (!env.webgl || env.saveData || !RETRO_KINDS.includes(want.kind)) {
    return null;
  }
  const tier = tierFor(env) === "phone" ? "phone" : "full";
  const scale = SCALE[tier];
  const s = settingsOf(want);
  return { kind: s.kind, tier, still: env.reducedMotion, scale,
    settings: render(s, scale) };
}

// One step down in resolution, or null at the floor.
export function stepDownPlan(p: RetroPlan, base: RetroSettings):
  RetroPlan | null {
  const scale = p.scale * 0.7;
  if (scale < SCALE.floor) return null;
  return { ...p, scale, settings: render(base, scale) };
}

export const retroGradientCss = (want: RetroWant): string => {
  const c = settingsOf(want).colours;
  return `linear-gradient(160deg, ${c[0]}, ${c[1]} 55%, ${c[2]})`;
};

// The poster frame: the same picture at the fixed poster angle, as a
// PNG data URI. null when WebGL2 is not there.
export function bgRetroPoster(want: RetroWant, w: number, h: number,
  doc: Document = document): string | null {
  const s = settingsOf(want), canvas = doc.createElement("canvas");
  const run = makeRunner(canvas, FRAGMENTS[s.kind], s, true,
    extraOf(s));
  if (!run) return null;
  run.resize(w, h);
  run.draw(POSTER_PHASE);
  const uri = canvas.toDataURL("image/png");
  run.dispose();
  return uri;
}

export interface RetroMount {
  readonly mode: "live" | "still";
  readonly frames: number;
  readonly scale: number;
  readonly steps: number;       // times the resolution was stepped down
  readonly budget: Budget;
  readonly canvas: HTMLCanvasElement;
  renderAt: (seconds: number) => void;
  stop: () => void;
  dispose: () => void;
}

export function mountBgRetro(host: HTMLElement, env: Env, want: RetroWant,
  budget: Budget = makeBudget(4)): RetroMount | null {
  host.style.background = retroGradientCss(want);
  let plan = planBgRetro(env, want);
  if (!plan) return null;
  const base = settingsOf(want), doc = host.ownerDocument;
  const canvas = doc.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%" +
    (plan.kind === "dither" || plan.kind === "glyphs" ?
      ";image-rendering:pixelated" : "");
  const run = makeRunner(canvas, FRAGMENTS[plan.kind], plan.settings,
    false, extraOf(plan.settings));
  if (!run) return null;
  host.appendChild(canvas);
  let frames = 0, steps = 0, mode: "live" | "still" = "live", live = true;
  let seen = true;
  const size = () => run.resize(host.clientWidth * plan!.scale,
    host.clientHeight * plan!.scale);
  const draw = (seconds: number) => {
    shown = phaseAt(seconds); run.draw(shown); frames++;
  };
  size();
  let shown = POSTER_PHASE;
  const freeze = () => {
    mode = "still"; live = false; loop?.(); shown = POSTER_PHASE;
    run.draw(shown);
  };
  const t0 = performance.now();
  const loop = plan.still ? null : frameLoop((now) => {
    if (!live) return false;
    draw((now - t0) / 1000);
    return !doc.hidden && seen;
  }, budget, () => {
    const next = stepDownPlan(plan!, base);
    if (!next) { freeze(); return; }
    plan = next; steps++; size();
  });
  const onVis = () => { if (!doc.hidden && live && seen) loop?.wake(); };
  doc.addEventListener("visibilitychange", onVis);
  // No frames while the hero is off screen.
  const io = loop && typeof IntersectionObserver !== "undefined" ?
    new IntersectionObserver((es) => {
      seen = es.some((e) => e.isIntersecting); onVis();
    }) : null;
  io?.observe(host);
  // A lost context leaves the host's own gradient showing.
  const lost = (e: Event) => {
    e.preventDefault(); live = false; mode = "still"; loop?.();
    canvas.remove();
  };
  canvas.addEventListener("webglcontextlost", lost);
  if (!loop) freeze();
  // a turned phone: resize, and paint again what a resize wipes
  const unwatch = watchSize(host, () => { size(); run.draw(shown); });
  return {
    get mode() { return mode; }, get frames() { return frames; },
    get scale() { return plan!.scale; }, get steps() { return steps; },
    budget, canvas, renderAt: draw,
    stop() { live = false; loop?.(); },
    dispose() {
      live = false; loop?.();
      doc.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", lost);
      io?.disconnect(); unwatch(); run.dispose(); canvas.remove();
    },
  };
}
export { LOOP_SECONDS };
