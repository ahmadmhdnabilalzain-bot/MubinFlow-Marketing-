// What puts a picture on a screen mesh. The rules are plain functions
// so a test can prove each one: how a video is set up (muted, looping,
// inline, autoplay), when it plays (only while seen), when it gives up
// (an error, a refused play, a stall) and what the screen shows then
// (the poster). Nothing here starts a download on its own.
import type { Env } from "../../capabilities";
import { chooseForm, type Form } from "../../scenes/form";

// A video or a canvas is already sRGB. The texture is told so, and the
// screen material is not tone mapped, so the pixel on the glass is the
// pixel of the source.
export const SOURCE_SPACE = "srgb";
export const STALL_MS = 8000;
export type SourceKind = "video" | "canvas" | "poster" | "none";

export interface VideoLike {
  muted: boolean; loop: boolean; playsInline: boolean; autoplay: boolean;
  preload: string; paused: boolean;
  play(): Promise<void>; pause(): void;
  setAttribute(name: string, value: string): void;
  addEventListener(type: string, fn: () => void): void;
  removeEventListener(type: string, fn: () => void): void;
}

// Muted first: a browser lets only a muted video start by itself.
export function configureVideo(v: VideoLike): void {
  v.muted = true;
  v.setAttribute("muted", "");
  v.loop = true;
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.autoplay = true;
  v.preload = "auto";
  v.setAttribute("aria-hidden", "true");
}

export interface ScreenWant {
  screen: string; video?: string; videoPhone?: string;
  canvas?: boolean; poster?: string;
}
export type ScreenPlan =
  | { ok: true; form: Form; source: SourceKind; video?: string }
  | { ok: false; reason: string };

// What this visitor gets on the screen. Reduced motion never starts a
// video: it shows the poster, or the page's own poster stays.
export function planScreen(env: Env, want: ScreenWant): ScreenPlan {
  if (!want.screen.trim()) return { ok: false, reason: "no screen named" };
  if (!want.video && !want.canvas && !want.poster) {
    return { ok: false, reason: "nothing to show on the screen" };
  }
  const { form, reason } = chooseForm(env);
  if (form === "static") {
    return { ok: false, reason: `${reason}: poster stays` };
  }
  if (form === "still") {
    return want.poster ? { ok: true, form, source: "poster" } :
      { ok: false, reason: "reduced motion, no poster: poster stays" };
  }
  const video = form === "phone" ? want.videoPhone ?? want.video : want.video;
  if (video) return { ok: true, form, source: "video", video };
  if (want.canvas) return { ok: true, form, source: "canvas" };
  return { ok: true, form, source: "poster" };
}

export interface Tree { name: string; isMesh?: boolean; children: Tree[] }
// Loaders turn spaces into underscores; match either spelling.
const same = (a: string, b: string) => a === b ||
  a.replace(/\s+/g, "_") === b.replace(/\s+/g, "_");

export function findScreen(root: Tree, name: string): Tree | null {
  if (root.isMesh && same(root.name, name)) return root;
  for (const c of root.children) {
    const hit = findScreen(c, name);
    if (hit) return hit;
  }
  return null;
}

export const visibleNow = (inView: boolean, docHidden: boolean): boolean =>
  inView && !docHidden;

export interface Timer {
  set(fn: () => void, ms: number): unknown; clear(id: unknown): void;
}
const clock: Timer = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

export type PlayState = "idle" | "playing" | "paused" | "failed";
export interface Playback {
  state(): PlayState; why(): string | null;
  show(visible: boolean): void; dispose(): void;
}

// One video, played only while it is seen. A video that errors, is
// refused its play, or has shown nothing after STALL_MS is given up on
// once, and `onFail` says why; the caller then shows the poster.
export function createPlayback(v: VideoLike, onFail: (why: string) => void,
  timer: Timer = clock): Playback {
  let state: PlayState = "idle", why: string | null = null, wait: unknown;
  let loaded = false;
  const settle = () => { if (wait !== undefined) timer.clear(wait);
    wait = undefined; };
  const fail = (reason: string) => {
    if (state === "failed") return;
    settle();
    v.pause();
    state = "failed"; why = reason;
    onFail(reason);
  };
  const onError = () => fail("video error");
  const onShown = () => { loaded = true; settle(); };
  v.addEventListener("error", onError);
  v.addEventListener("loadeddata", onShown);
  // a play() cut short by our own pause rejects too: not a failure.
  // A file that cannot be played rejects play() as "NotSupportedError",
  // before or after its "error" event: the file is at fault either way.
  const refused = (e: unknown) => {
    const name = (e as { name?: string } | null)?.name;
    if (name === "NotSupportedError") fail("video error");
    else if (name !== "AbortError") fail("play refused");
  };
  let gone = false;
  const start = () => {
    state = "playing";
    if (!loaded && wait === undefined) {
      wait = timer.set(() => fail("video stalled"), STALL_MS);
    }
    v.play().catch((e) => { if (!gone) refused(e); });
  };
  return {
    state: () => state, why: () => why,
    show: (visible) => {
      if (state === "failed") return;
      if (visible) { if (state !== "playing") start(); return; }
      if (state === "playing") { v.pause(); state = "paused"; settle(); }
    },
    dispose: () => {
      gone = true;
      settle();
      v.removeEventListener("error", onError);
      v.removeEventListener("loadeddata", onShown);
      v.pause();
    },
  };
}
