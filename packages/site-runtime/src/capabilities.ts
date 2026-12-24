// What this browser can do, and what the page should therefore do.
// Decisions are pure functions so that tests can prove each one.
import {
  share,
} from "../../../tools/lib/governor.mjs";
export interface Env {
  reducedMotion: boolean;
  coarsePointer: boolean;
  saveData: boolean;
  webgl: boolean;
  lowMemory: boolean;
  width: number;
  dpr: number;
}
export type Tier = "scene" | "video" | "poster";
export interface TierChoice { tier: Tier; reason: string }

export function hasWebgl(doc: Document = document): boolean {
  try {
    const c = doc.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as
      WebGLRenderingContext | null;
    // a browser allows few contexts: the probe gives its own back
    gl?.getExtension?.("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
}

export function detectEnv(win: Window = window): Env {
  const mq = (q: string) => win.matchMedia(q).matches;
  const nav = win.navigator as Navigator & {
    deviceMemory?: number; connection?: { saveData?: boolean };
  };
  return {
    reducedMotion: mq("(prefers-reduced-motion: reduce)"),
    coarsePointer: mq("(pointer: coarse)"),
    saveData: nav.connection?.saveData === true ||
      mq("(prefers-reduced-data: reduce)"),
    webgl: hasWebgl(win.document),
    lowMemory: (nav.deviceMemory ?? 8) <= 2,
    width: win.innerWidth,
    dpr: win.devicePixelRatio || 1,
  };
}

// Ladder: scene, then video, then poster. The poster is the floor and
// is always in the HTML, so no path ends without a picture.
export function chooseTier(env: Env, hasVideo: boolean): TierChoice {
  if (env.reducedMotion) return { tier: "poster", reason: "reduced motion" };
  if (env.saveData) return { tier: "poster", reason: "data saver" };
  const canVideo = hasVideo;
  if (!env.webgl) {
    return canVideo ? { tier: "video", reason: "no WebGL" } :
      { tier: "poster", reason: "no WebGL, no video" };
  }
  if (env.lowMemory) {
    return canVideo ? { tier: "video", reason: "low memory" } :
      { tier: "poster", reason: "low memory, no video" };
  }
  return { tier: "scene", reason: "full" };
}

// Smooth scroll is off for reduced motion and for touch screens,
// where the native feel is already smooth.
export function smoothScrollAllowed(env: Env): boolean {
  return !env.reducedMotion && !env.coarsePointer;
}

// The pixel ratio is the biggest single saving on a phone.
export function pixelRatioCap(env: Env): number {
  const phone = env.coarsePointer || env.width < 700;
  return Math.min(env.dpr, phone ? 1.5 : 2) * share();
}

export const isRtl = (el: Element = document.documentElement): boolean =>
  getComputedStyle(el).direction === "rtl";
