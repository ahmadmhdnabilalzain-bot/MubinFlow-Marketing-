import { describe, expect, it } from "vitest";
import type Hls from "hls.js";
import type { Env } from "../src/capabilities";
import { attachEngine, detectSupport, formFor, hlsConfig, planHls, rungAt,
  type AttachOptions, type HlsFilm, type RungEvent, type Support }
  from "../src/web-b/hls";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const PHONE: Env = { ...ENV, coarsePointer: true, width: 390 };
const ALL: Support = { native: true, hlsjs: true };
const rung = (name: string, h: number, bandwidth: number) => ({ name,
  width: h * 16 / 9, height: h, bandwidth, averageBandwidth: bandwidth * 0.7,
  playlist: `${name}/index.m3u8` });
const FILM: HlsFilm = { master: "master.m3u8", poster: "poster.jpg",
  rungs: [rung("r360", 360, 7e5), rung("r540", 540, 1.4e6),
    rung("r720", 720, 2.6e6)] };

describe("support", () => {
  const win = (ms: unknown) => ({ MediaSource: ms }) as unknown as Window;
  const ok = { isTypeSupported: () => true };
  it("reads native HLS from canPlayType and hls.js from Media Source", () => {
    expect(detectSupport({ canPlayType: () => "maybe" }, win(ok)))
      .toEqual({ native: true, hlsjs: true });
    expect(detectSupport({ canPlayType: () => "" }, win(undefined)))
      .toEqual({ native: false, hlsjs: false });
    expect(detectSupport({ canPlayType: () => "" }, win({
      isTypeSupported: () => { throw new Error("x"); } })).hlsjs).toBe(false);
  });
});

describe("the plan", () => {
  it("uses native HLS where the browser has it, hls.js otherwise", () => {
    expect(planHls(ENV, ALL, FILM).engine).toBe("native");
    expect(planHls(ENV, { native: false, hlsjs: true }, FILM).engine)
      .toBe("hlsjs");
    expect(planHls(ENV, { native: false, hlsjs: false }, FILM).engine)
      .toBe("poster");
  });

  it("starts a phone on the lowest rung and a desktop on auto", () => {
    expect(planHls(PHONE, ALL, FILM)).toMatchObject({ form: "phone",
      startRung: 0, autoplay: true });
    expect(planHls(ENV, ALL, FILM)).toMatchObject({ form: "full",
      startRung: -1, autoplay: true });
    expect(hlsConfig(planHls(PHONE, ALL, FILM)).startLevel).toBe(0);
    expect(hlsConfig(planHls(ENV, ALL, FILM)).startLevel).toBe(-1);
    expect(hlsConfig(planHls(PHONE, ALL, FILM)).maxBufferLength)
      .toBeLessThan(hlsConfig(planHls(ENV, ALL, FILM)).maxBufferLength!);
    expect(hlsConfig(planHls(ENV, ALL, FILM)).capLevelToPlayerSize).toBe(true);
  });

  it("holds the film for reduced motion and for a data saver", () => {
    const still = planHls({ ...ENV, reducedMotion: true }, ALL, FILM);
    expect(still).toMatchObject({ form: "still", autoplay: false,
      startRung: 0, reason: "reduced motion" });
    expect(planHls({ ...ENV, saveData: true }, ALL, FILM))
      .toMatchObject({ autoplay: false, startRung: 0, reason: "data saver" });
    expect(formFor({ ...PHONE, reducedMotion: true })).toBe("still");
  });

  it("falls to the poster with no rungs, and obeys a forced engine", () => {
    expect(planHls(ENV, ALL, { ...FILM, rungs: [] }).engine).toBe("poster");
    expect(planHls(ENV, ALL, FILM, "hlsjs").engine).toBe("hlsjs");
    expect(planHls(ENV, { native: false, hlsjs: true }, FILM, "native")
      .engine).toBe("poster");
  });

  it("names a rung from a level, lowest bandwidth first", () => {
    expect(rungAt(FILM, 0)?.name).toBe("r360");
    expect(rungAt(FILM, 2)?.height).toBe(720);
    expect(rungAt(FILM, 3)).toBeNull();
    const shuffled = { ...FILM, rungs: [...FILM.rungs].reverse() };
    expect(rungAt(shuffled, 0)?.name).toBe("r360");
  });
});

type Handler = (e: string, d: Record<string, unknown>) => void;
class FakeHls {
  static Events = { LEVEL_SWITCHED: "sw", ERROR: "err" };
  static last: FakeHls;
  handlers = new Map<string, Handler>(); loaded = ""; destroyed = false;
  bandwidthEstimate = 1_234_567; currentLevel = 0;
  constructor(public config: unknown) { FakeHls.last = this; }
  on(n: string, h: Handler) { this.handlers.set(n, h); }
  loadSource(u: string) { this.loaded = u; }
  attachMedia() { /* the element is not read */ }
  destroy() { this.destroyed = true; }
  fire(n: string, d: Record<string, unknown>) { this.handlers.get(n)!(n, d); }
}
const fakeVideo = () => {
  const v = { src: "", loads: 0, listeners: new Set<string>(),
    addEventListener(n: string) { v.listeners.add(n); },
    removeEventListener(n: string) { v.listeners.delete(n); },
    removeAttribute() { v.src = ""; }, load() { v.loads++; } };
  return v;
};

function opts(over: Partial<AttachOptions>, video = fakeVideo()) {
  const rungs: RungEvent[] = [], fails: string[] = [];
  const o = { video: video as unknown as HTMLVideoElement, film: FILM,
    masterUrl: "https://x.test/film/master.m3u8",
    lowUrl: "https://x.test/film/r360/index.m3u8",
    plan: planHls(ENV, ALL, FILM), now: () => 42,
    loadHls: () => Promise.resolve(FakeHls as unknown as typeof Hls),
    onRung: (e: RungEvent) => rungs.push(e), onFail: (w: string) =>
      fails.push(w), ...over };
  return { o, rungs, fails, video };
}

describe("the engines", () => {
  it("plays natively from the master playlist", async () => {
    const { o, video } = opts({});
    const a = await attachEngine(o);
    expect(a?.engine).toBe("native");
    expect(video.src).toBe("https://x.test/film/master.m3u8");
    a!.destroy();
    expect(video.src).toBe("");
    expect(video.loads).toBe(1);
  });

  it("holds a native phone on the low rung when the film waits", async () => {
    const plan = planHls({ ...PHONE, saveData: true }, ALL, FILM);
    const { o, video } = opts({ plan });
    await attachEngine(o);
    expect(video.src).toContain("r360/index.m3u8");
  });

  it("hands hls.js the plan and logs each rung change", async () => {
    const plan = planHls(PHONE, { native: false, hlsjs: true }, FILM);
    const { o, rungs } = opts({ plan });
    const a = await attachEngine(o);
    const h = FakeHls.last;
    expect(a?.engine).toBe("hlsjs");
    expect(h.loaded).toBe("https://x.test/film/master.m3u8");
    expect((h.config as { startLevel: number }).startLevel).toBe(0);
    h.fire("sw", { level: 0 }); h.fire("sw", { level: 2 });
    expect(rungs.map((r) => [r.level, r.name, r.height])).toEqual([
      [0, "r360", 360], [2, "r720", 720]]);
    expect(rungs[0]).toMatchObject({ at: 42, estimate: 1_234_567,
      bandwidth: 7e5 });
    a!.destroy();
    expect(h.destroyed).toBe(true);
  });

  it("reports a fatal error and ignores a recoverable one", async () => {
    const plan = planHls(ENV, { native: false, hlsjs: true }, FILM);
    const { o, fails } = opts({ plan });
    await attachEngine(o);
    FakeHls.last.fire("err", { fatal: false, type: "n", details: "slow" });
    expect(fails).toEqual([]);
    FakeHls.last.fire("err", { fatal: true, type: "networkError",
      details: "manifestLoadError" });
    expect(fails).toEqual(["networkError: manifestLoadError"]);
  });

  it("reports a library that will not load, poster stays", async () => {
    const plan = planHls(ENV, { native: false, hlsjs: true }, FILM);
    const { o, fails } = opts({ plan, loadHls: () =>
      Promise.reject(new Error("chunk failed")) });
    expect(await attachEngine(o)).toBeNull();
    expect(fails).toEqual(["chunk failed"]);
    const none = opts({ plan: planHls(ENV, { native: false, hlsjs: false },
      FILM) });
    expect(await attachEngine(none.o)).toBeNull();
    expect(none.fails).toEqual([]);
  });
});
