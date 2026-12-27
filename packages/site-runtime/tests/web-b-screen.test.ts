import { describe, expect, it } from "vitest";
import { CanvasTexture, Group, Mesh, SRGBColorSpace } from "three";
import {
  SOURCE_SPACE, STALL_MS, configureVideo, createPlayback, findScreen,
  planScreen, visibleNow, type Timer, type Tree, type VideoLike,
} from "../src/web-b/screen";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390 };

// A video we drive by hand: it records what the code does to it.
function fakeVideo(refuse = false) {
  const on = new Map<string, Set<() => void>>();
  const log: string[] = [];
  const attrs: Record<string, string> = {};
  const v: VideoLike & { fire(t: string): void; log: string[];
    attrs: Record<string, string> } = {
    muted: false, loop: false, playsInline: false, autoplay: false,
    preload: "none", paused: true, log, attrs,
    play: () => { log.push("play"); v.paused = false;
      return refuse ? Promise.reject(new Error("blocked")) :
        Promise.resolve(); },
    pause: () => { log.push("pause"); v.paused = true; },
    setAttribute: (n, val) => { attrs[n] = val; },
    addEventListener: (t, f) => { (on.get(t) ?? on.set(t, new Set())
      .get(t)!).add(f); },
    removeEventListener: (t, f) => { on.get(t)?.delete(f); },
    fire: (t) => on.get(t)?.forEach((f) => f()),
  };
  return Object.assign(v, { listeners: (t: string) => on.get(t)?.size ?? 0 });
}
function hand() {
  const pending: { fn: () => void; ms: number; live: boolean }[] = [];
  const timer: Timer = {
    set: (fn, ms) => { pending.push({ fn, ms, live: true });
      return pending.length - 1; },
    clear: (id) => { pending[id as number]!.live = false; },
  };
  return { timer, pending,
    fire: () => pending.filter((p) => p.live).forEach((p) => p.fn()) };
}
const tick = () => new Promise((r) => setTimeout(r, 0));

describe("what a visitor gets on the screen", () => {
  it("plays the video on a desktop and the light one on a phone", () => {
    const want = { screen: "Screen", video: "/a.webm",
      videoPhone: "/a-small.webm", poster: "/p.jpg" };
    expect(planScreen(DESK, want)).toMatchObject({ ok: true, form: "full",
      source: "video", video: "/a.webm" });
    expect(planScreen(PHONE, want)).toMatchObject({ ok: true, form: "phone",
      source: "video", video: "/a-small.webm" });
    expect(planScreen(PHONE, { screen: "Screen", video: "/a.webm" }))
      .toMatchObject({ video: "/a.webm" });
  });

  it("uses a canvas when there is no video, the poster when neither", () => {
    expect(planScreen(DESK, { screen: "S", canvas: true, poster: "/p" }))
      .toMatchObject({ ok: true, source: "canvas" });
    expect(planScreen(DESK, { screen: "S", poster: "/p" }))
      .toMatchObject({ ok: true, source: "poster" });
  });

  it("never starts a video under reduced motion", () => {
    const env = { ...DESK, reducedMotion: true };
    expect(planScreen(env, { screen: "S", video: "/a", poster: "/p" }))
      .toMatchObject({ ok: true, form: "still", source: "poster" });
    const none = planScreen(env, { screen: "S", video: "/a" });
    expect(none).toMatchObject({ ok: false });
    expect((none as { reason: string }).reason).toContain("no poster");
  });

  it("keeps the page poster with no WebGL, a data saver or low memory", () => {
    const want = { screen: "S", video: "/a", poster: "/p" };
    for (const [env, why] of [
      [{ ...DESK, webgl: false }, "no WebGL"],
      [{ ...DESK, saveData: true }, "data saver"],
      [{ ...DESK, lowMemory: true }, "low memory"]] as const) {
      const p = planScreen(env, want);
      expect(p).toMatchObject({ ok: false });
      expect((p as { reason: string }).reason).toContain(why);
    }
  });

  it("refuses a plan with no screen name or nothing to show", () => {
    expect(planScreen(DESK, { screen: " ", video: "/a" }))
      .toMatchObject({ ok: false, reason: "no screen named" });
    expect(planScreen(DESK, { screen: "S" }))
      .toMatchObject({ ok: false, reason: "nothing to show on the screen" });
  });
});

describe("the screen mesh is found by name", () => {
  const mesh = (name: string) => { const m = new Mesh(); m.name = name;
    return m; };
  it("finds a named mesh deep in the model", () => {
    const root = new Group(), inner = new Group(), screen = mesh("Screen");
    inner.add(mesh("Body"), screen);
    root.add(inner);
    expect(findScreen(root as unknown as Tree, "Screen")).toBe(screen);
  });
  it("matches the loader's underscore spelling of a spaced name", () => {
    const root = new Group(), screen = mesh("Phone_Screen");
    root.add(screen);
    expect(findScreen(root as unknown as Tree, "Phone Screen")).toBe(screen);
  });
  it("is null for a missing name and ignores non-mesh nodes", () => {
    const root = new Group(), g = new Group();
    g.name = "Screen";
    root.add(g, mesh("Body"));
    expect(findScreen(root as unknown as Tree, "Screen")).toBeNull();
  });
});

describe("a video is set up to start by itself", () => {
  it("is muted, looping, inline and autoplay, with the attributes", () => {
    const v = fakeVideo();
    configureVideo(v);
    expect(v).toMatchObject({ muted: true, loop: true, playsInline: true,
      autoplay: true, preload: "auto" });
    expect(v.attrs).toMatchObject({ muted: "", playsinline: "",
      "aria-hidden": "true" });
  });
  it("tells a texture its source is sRGB, as three.js names it", () => {
    expect(SOURCE_SPACE).toBe(SRGBColorSpace);
    const t = new CanvasTexture({} as HTMLCanvasElement);
    t.colorSpace = SOURCE_SPACE;
    expect(t.colorSpace).toBe("srgb");
  });
});

describe("a video plays only while it is seen", () => {
  it("plays in view, pauses out of view, plays again back in view", () => {
    const v = fakeVideo(), fails: string[] = [];
    const pb = createPlayback(v, (w) => fails.push(w), hand().timer);
    expect(pb.state()).toBe("idle");
    pb.show(true);
    expect(pb.state()).toBe("playing");
    pb.show(false);
    expect(pb.state()).toBe("paused");
    pb.show(true);
    expect(v.log).toEqual(["play", "pause", "play"]);
    expect(fails).toEqual([]);
  });
  it("does not pause a video that never played", () => {
    const v = fakeVideo();
    const pb = createPlayback(v, () => undefined, hand().timer);
    pb.show(false);
    expect(v.log).toEqual([]);
  });
  it("is visible only when in view and the tab is in front", () => {
    expect(visibleNow(true, false)).toBe(true);
    expect(visibleNow(true, true)).toBe(false);
    expect(visibleNow(false, false)).toBe(false);
  });
  it("does not call play twice while it is already playing", () => {
    const v = fakeVideo();
    const pb = createPlayback(v, () => undefined, hand().timer);
    pb.show(true); pb.show(true);
    expect(v.log).toEqual(["play"]);
  });
});

describe("a video that fails gives way once, with a reason", () => {
  it("gives up when the browser refuses to play it", async () => {
    const v = fakeVideo(true), fails: string[] = [];
    const pb = createPlayback(v, (w) => fails.push(w), hand().timer);
    pb.show(true);
    await tick();
    expect(fails).toEqual(["play refused"]);
    expect(pb.state()).toBe("failed");
    pb.show(true);                       // a failed video is never retried
    expect(v.log.filter((l) => l === "play")).toHaveLength(1);
  });
  it("blames the file when play fails before its error event", async () => {
    const v = fakeVideo(), fails: string[] = [];
    v.play = () => Promise.reject(Object.assign(new Error("no source"),
      { name: "NotSupportedError" }));
    const pb = createPlayback(v, (w) => fails.push(w), hand().timer);
    pb.show(true);
    await tick();
    v.fire("error");
    expect(fails).toEqual(["video error"]);
  });
  it("gives up on a media error, and only once", () => {
    const v = fakeVideo(), fails: string[] = [];
    const pb = createPlayback(v, (w) => fails.push(w), hand().timer);
    pb.show(true);
    v.fire("error"); v.fire("error");
    expect(fails).toEqual(["video error"]);
    expect(pb.why()).toBe("video error");
    expect(v.paused).toBe(true);
  });
  it("gives up when nothing has loaded after the stall time", () => {
    const v = fakeVideo(), fails: string[] = [], h = hand();
    const pb = createPlayback(v, (w) => fails.push(w), h.timer);
    pb.show(true);
    expect(h.pending[0]!.ms).toBe(STALL_MS);
    h.fire();
    expect(fails).toEqual(["video stalled"]);
  });
  it("does not stall once data has shown, even after a replay", () => {
    const v = fakeVideo(), fails: string[] = [], h = hand();
    const pb = createPlayback(v, (w) => fails.push(w), h.timer);
    pb.show(true);
    v.fire("loadeddata");
    pb.show(false); pb.show(true);
    h.fire();
    expect(fails).toEqual([]);
    expect(h.pending).toHaveLength(1);   // no second timer was set
  });
  it("lets go of its listeners and timer on dispose", () => {
    const v = fakeVideo(), h = hand();
    const pb = createPlayback(v, () => undefined, h.timer);
    pb.show(true);
    pb.dispose();
    expect(v.listeners("error")).toBe(0);
    expect(v.listeners("loadeddata")).toBe(0);
    expect(h.pending[0]!.live).toBe(false);
  });
});
