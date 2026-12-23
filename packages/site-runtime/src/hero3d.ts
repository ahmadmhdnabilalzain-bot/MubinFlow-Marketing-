// A 3D hero that is fast first and rich later. The poster is in the
// HTML and is the first thing painted. The scene code and the GLB are
// fetched only when the hero is near the viewport, drawing stops when
// it is off screen, and any failure steps down a ladder:
// scene, then video, then poster. The ladder never ends empty.
import { pauseButton } from "../../site-shaders/src/pause-button";
import { chooseTier, type Env, type Tier } from "./capabilities";
import type { SceneHandle, SceneOptions } from "./hero-scene";

export interface HeroOptions {
  glbUrl: string;
  videoUrl?: string;
  nearMargin?: string;
  /** Folder with the KTX2 transcoder files; turns KTX2 textures on. */
  basisPath?: string;
  /** Plain-texture copy for a GPU that has no compressed formats. */
  fallbackUrl?: string;
}
export interface Hero {
  tier: () => Tier;
  frames: () => number;
  dpr: () => number;
  destroy: () => void;
}

function setTier(el: HTMLElement, tier: Tier, why: string): void {
  el.dataset.tier = tier;
  el.dataset.why = why;
}

function showVideo(el: HTMLElement, url: string): void {
  const v = el.ownerDocument.createElement("video");
  v.src = url;
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.autoplay = true;
  v.setAttribute("aria-hidden", "true");
  v.className = "hero-video";
  el.append(v);
  // our own pause() cuts a pending play short: keep the video then
  void v.play().catch((e: { name?: string }) => {
    if (e?.name !== "AbortError") v.remove();
  });
}

const videoIn = (el: HTMLElement) =>
  el.querySelector<HTMLVideoElement>("video.hero-video");

// Scene and fallback video alike run only while they are seen.
function run(el: HTMLElement, st: State, seen: boolean): void {
  const on = seen && !st.paused;
  if (on) st.scene?.start(); else st.scene?.pause();
  const v = videoIn(el);
  if (!v) return;
  if (on) void v.play().catch(() => undefined);
  else v.pause();
}

// Step down from `from`; the poster is always the floor.
function stepDown(el: HTMLElement, o: HeroOptions, from: Tier,
  why: string): Tier {
  el.querySelector("canvas")?.remove();
  if (from === "scene" && o.videoUrl) {
    showVideo(el, o.videoUrl);
    setTier(el, "video", why);
    return "video";
  }
  setTier(el, "poster", why);
  return "poster";
}

interface State {
  tier: Tier;
  scene: SceneHandle | null;
  visible: boolean;
  started: boolean;
  gone: boolean;
  /** The visitor pressed Pause. */
  paused: boolean;
  unpress: (() => void) | null;
}

/** What the scene needs from the hero's options, nothing unset. */
function sceneOptions(o: HeroOptions): SceneOptions {
  return { ...(o.basisPath ? { basisPath: o.basisPath } : {}),
    ...(o.fallbackUrl ? { fallbackUrl: o.fallbackUrl } : {}) };
}

function makeLoad(el: HTMLElement, env: Env, o: HeroOptions, st: State) {
  const fail = (why: string) => {
    st.scene?.dispose();
    st.scene = null;
    st.tier = stepDown(el, o, "scene", why);
    // the visitor's pause holds over whatever it steps down to
    run(el, st, st.visible);
  };
  return async () => {
    st.started = true;
    const canvas = el.ownerDocument.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "hero-canvas";
    el.append(canvas);
    try {
      const { buildScene } = await import("./hero-scene");
      st.scene = await buildScene(canvas, o.glbUrl, env,
        () => fail("context lost"), sceneOptions(o));
      if (st.gone) { st.scene.dispose(); return; }
      el.dataset.ready = "true";
      offerPause(el, st);
      if (st.visible) run(el, st, true);
    } catch (e) { fail(`scene failed: ${(e as Error).message}`); }
  };
}

// What turns or loops with no end gets the visitor's pause button.
function offerPause(el: HTMLElement, st: State): void {
  st.unpress ??= pauseButton(el, (on) => {
    st.paused = on;
    run(el, st, st.visible);
  });
}

// Near view starts loading; being on screen starts and stops drawing.
function observe(el: HTMLElement, o: HeroOptions, st: State,
  load: () => Promise<void>): () => void {
  const doc = el.ownerDocument;
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting) || st.started) return;
    near.disconnect();
    if (st.tier === "scene") void load();
    else if (st.tier === "video" && o.videoUrl) {
      showVideo(el, o.videoUrl);
      offerPause(el, st);
      // near is not yet seen: it waits until it is
      const r = el.getBoundingClientRect();
      if (r.top >= doc.documentElement.clientHeight || r.bottom <= 0) {
        videoIn(el)?.pause();
      }
    }
  }, { rootMargin: o.nearMargin ?? "200px" });
  const vis = new IntersectionObserver((es) => {
    st.visible = es.some((e) => e.isIntersecting);
    run(el, st, st.visible);
  });
  const onHidden = () => {
    if (doc.hidden) run(el, st, false);
    else if (st.visible) run(el, st, true);
  };
  doc.addEventListener("visibilitychange", onHidden);
  near.observe(el);
  vis.observe(el);
  return () => {
    near.disconnect();
    vis.disconnect();
    doc.removeEventListener("visibilitychange", onHidden);
  };
}

export function mountHero(el: HTMLElement, env: Env,
  o: HeroOptions): Hero {
  const choice = chooseTier(env, !!o.videoUrl);
  const st: State = { tier: choice.tier, scene: null, visible: false,
    started: false, gone: false, paused: false, unpress: null };
  setTier(el, st.tier, choice.reason);
  const unobserve = observe(el, o, st, makeLoad(el, env, o, st));
  return {
    tier: () => st.tier,
    frames: () => st.scene?.frames() ?? 0,
    dpr: () => st.scene?.dpr() ?? 0,
    destroy: () => {
      st.gone = true;
      st.unpress?.();
      unobserve();
      st.scene?.dispose();
      const v = videoIn(el);
      v?.pause(); v?.removeAttribute("src"); v?.load(); v?.remove();
      el.querySelector("canvas.hero-canvas")?.remove();
    },
  };
}
