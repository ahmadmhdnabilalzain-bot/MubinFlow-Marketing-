// The choices and the engine behind an adaptive film. Native HLS is
// used where the browser has it, hls.js (Apache-2.0, loaded only when
// needed) elsewhere, and the poster when neither can play. A phone
// starts on the lowest rung and a data saver or reduced motion never
// starts the film by itself. Decisions are pure so tests can prove them.
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import type Hls from "hls.js";
import type { HlsConfig } from "hls.js";

export type Form = "full" | "phone" | "still";
export type Engine = "native" | "hlsjs" | "poster";

export interface RungInfo {
  name: string; width: number; height: number; bandwidth: number;
  averageBandwidth: number; playlist: string;
}
/** The part of hls.json the player reads (packHls writes the rest). */
export interface HlsFilm {
  master: string; poster: string; rungs: RungInfo[];
}
export interface Support { native: boolean; hlsjs: boolean }
export interface HlsPlan {
  form: Form; engine: Engine; autoplay: boolean;
  /** Index of the rung to start on; -1 lets the player decide. */
  startRung: number; bufferSeconds: number; reason: string;
}
export interface RungEvent {
  at: number; level: number; name: string; height: number;
  bandwidth: number; estimate: number;
}

const MPEGURL = "application/vnd.apple.mpegurl";
const AVC = 'video/mp4; codecs="avc1.4d401f,mp4a.40.2"';

/** What this browser can play: native HLS, or Media Source for hls.js. */
export function detectSupport(video: Pick<HTMLVideoElement,
  "canPlayType">, win: Window = window): Support {
  const w = win as unknown as { MediaSource?: { isTypeSupported(t: string):
    boolean }; ManagedMediaSource?: { isTypeSupported(t: string): boolean } };
  const ms = w.MediaSource ?? w.ManagedMediaSource;
  const ok = (() => { try { return !!ms?.isTypeSupported(AVC); } catch {
    return false; } })();
  return { native: video.canPlayType(MPEGURL) !== "", hlsjs: ok };
}

export const formFor = (env: Env): Form =>
  env.reducedMotion ? "still" : tierFor(env) === "phone" ? "phone" : "full";

/** The plan for a visit. `prefer` makes a test use one engine. */
export function planHls(env: Env, support: Support, film: HlsFilm,
  prefer?: Engine): HlsPlan {
  const form = formFor(env);
  const engine: Engine = !film.rungs.length ? "poster" :
    prefer === "hlsjs" && support.hlsjs ? "hlsjs" :
    prefer === "native" && support.native ? "native" :
    prefer ? "poster" :
    support.native ? "native" : support.hlsjs ? "hlsjs" : "poster";
  const hold = env.reducedMotion || env.saveData;
  const reason = engine === "poster" ? "no engine can play it" :
    env.reducedMotion ? "reduced motion" : env.saveData ? "data saver" :
    form === "phone" ? "phone starts low" : "auto";
  return { form, engine, reason, autoplay: engine !== "poster" && !hold,
    startRung: form === "phone" || hold ? 0 : -1,
    bufferSeconds: form === "phone" ? 10 : 30 };
}

/** The hls.js settings that carry the plan. */
export function hlsConfig(plan: HlsPlan): Partial<HlsConfig> {
  return { startLevel: plan.startRung, capLevelToPlayerSize: true,
    maxBufferLength: plan.bufferSeconds, maxMaxBufferLength:
    plan.bufferSeconds, abrEwmaDefaultEstimate: plan.startRung === 0 ?
      400_000 : 2_000_000, enableWorker: true };
}

/** A rung from a level index, by the film's own list. */
export function rungAt(film: HlsFilm, level: number): RungInfo | null {
  const sorted = [...film.rungs].sort((a, b) => a.bandwidth - b.bandwidth);
  return sorted[level] ?? null;
}

export interface Attached {
  engine: Engine; destroy(): void; level(): number;
}
export interface AttachOptions {
  video: HTMLVideoElement; masterUrl: string; lowUrl: string;
  plan: HlsPlan; film: HlsFilm; now: () => number;
  loadHls?: () => Promise<typeof Hls>;
  onRung: (e: RungEvent) => void; onFail: (why: string) => void;
}

function attachNative(o: AttachOptions): Attached {
  // A phone that holds the film (data saver) plays the lowest rung's
  // own playlist, so even a native player cannot start high.
  const src = o.plan.startRung === 0 && !o.plan.autoplay ? o.lowUrl :
    o.masterUrl;
  const fail = () => o.onFail("the browser could not play the stream");
  o.video.addEventListener("error", fail, { once: true });
  o.video.src = src;
  return { engine: "native", level: () => -1, destroy() {
    o.video.removeEventListener("error", fail);
    o.video.removeAttribute("src"); o.video.load(); } };
}

async function attachHls(o: AttachOptions): Promise<Attached> {
  const Ctor = o.loadHls ? await o.loadHls() :
    (await import("hls.js")).default;
  const hls = new Ctor(hlsConfig(o.plan));
  hls.on(Ctor.Events.LEVEL_SWITCHED, (_e, d) => {
    const r = rungAt(o.film, d.level);
    o.onRung({ at: o.now(), level: d.level, name: r?.name ?? "?",
      height: r?.height ?? 0, bandwidth: r?.bandwidth ?? 0,
      estimate: Math.round(hls.bandwidthEstimate || 0) });
  });
  hls.on(Ctor.Events.ERROR, (_e, d) => {
    if (d.fatal) o.onFail(`${d.type}: ${d.details}`);
  });
  hls.loadSource(o.masterUrl);
  hls.attachMedia(o.video);
  return { engine: "hlsjs", level: () => hls.currentLevel,
    destroy: () => hls.destroy() };
}

/** Connects the video to its engine. Never throws: a failure to load
 * the engine is reported through onFail and the poster stays. */
export async function attachEngine(o: AttachOptions):
  Promise<Attached | null> {
  try {
    if (o.plan.engine === "native") return attachNative(o);
    if (o.plan.engine === "hlsjs") return await attachHls(o);
  } catch (e) { o.onFail(e instanceof Error ? e.message : String(e)); }
  return null;
}
