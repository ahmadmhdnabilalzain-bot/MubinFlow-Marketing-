// Which form of a cut-out loop this browser can show with its alpha.
// The ladder, best first: an HEVC alpha .mov where the browser plays
// it, the VP9 alpha .webm, the image sequence with alpha, one still.
// The choice reads `canPlayType`, never the browser's name.
//
// Assumption, not tested here: a browser that plays quicktime HEVC is
// WebKit, and WebKit's VP9 drops alpha. With no .mov to give it, that
// browser skips the webm and takes the sequence, so a cut-out is never
// shown on a black box.
import type { Env } from "../../capabilities";

export type Rung = "mov" | "webm" | "sequence" | "still";
export interface AlphaSources {
  webm?: string | null;
  mov?: string | null;
  /** The still, and the first frame of the sequence. */
  poster: string;
  sequence?: { count: number; src: (i: number) => string };
}
export interface Support { canPlayType: (type: string) => string }
export interface AlphaChoice { rung: Rung; ladder: Rung[]; reason: string }

export const MOV_TYPE = 'video/quicktime; codecs="hvc1"';
export const WEBM_TYPE = 'video/webm; codecs="vp09.00.10.08"';

const yes = (s: Support, t: string) => s.canPlayType(t) !== "";

/** Every rung the page may try, in order, ending in the still. */
export function pickAlpha(support: Support, s: AlphaSources,
  env: Env): AlphaChoice {
  const still = (reason: string): AlphaChoice =>
    ({ rung: "still", ladder: ["still"], reason });
  if (env.reducedMotion) return still("reduced motion");
  if (env.saveData) return still("data saver");
  const webkit = yes(support, MOV_TYPE);
  const ladder: Rung[] = [];
  const video = !env.lowMemory;
  if (video && s.mov && webkit) ladder.push("mov");
  if (video && s.webm && !webkit && yes(support, WEBM_TYPE)) {
    ladder.push("webm");
  }
  if (s.sequence && s.sequence.count > 1) ladder.push("sequence");
  ladder.push("still");
  return { rung: ladder[0] as Rung, ladder, reason: why(ladder[0] as Rung,
    webkit, env, s) };
}

function why(r: Rung, webkit: boolean, env: Env, s: AlphaSources) {
  if (r === "mov") return "plays HEVC alpha";
  if (r === "webm") return "plays VP9 alpha";
  if (r === "sequence") {
    if (env.lowMemory) return "low memory";
    if (webkit && !s.mov) return "no .mov for a browser that drops VP9 alpha";
    return "no video type with alpha";
  }
  return "nothing else to show";
}

/** What `packWebAlpha` writes beside the files (edit package). */
export interface AlphaManifest {
  webm: string; mov: string | null; poster: string;
  sequence: { pattern: string; count: number };
}

/** The sources of a made loop, with every name under `base`. */
export function sourcesFromManifest(m: AlphaManifest,
  base: string): AlphaSources {
  const at = (n: string) => (base === "" ? n
    : base.replace(/\/?$/, "/") + n);
  const num = (i: number) => m.sequence.pattern.replace(/%0?(\d*)d/,
    (_x, w: string) => String(i + 1).padStart(Number(w) || 0, "0"));
  return { webm: at(m.webm), mov: m.mov ? at(m.mov) : null,
    poster: at(m.poster),
    sequence: { count: m.sequence.count, src: (i) => at(num(i)) } };
}
