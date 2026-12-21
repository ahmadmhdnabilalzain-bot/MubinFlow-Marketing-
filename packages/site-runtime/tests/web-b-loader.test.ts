import { describe, expect, it } from "vitest";
import {
  ByteProgress, CAP_MS, cleanManifest, percentText, planLoader, runLoader,
  shellCss, words, type ManifestItem, type Timer,
} from "../src/web-b/loader";
import type { Env } from "../src/capabilities";
import { clientLine, filedArabic } from "../../../org/client-arabic/lines";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390 };
const MANI: ManifestItem[] = [{ url: "/a.glb", bytes: 1000 },
  { url: "/b.ktx2", bytes: 3000 }];

// A clock we turn by hand, and files whose bytes we release by hand.
function rig() {
  let now = 0;
  const timers: { fn: () => void; ms: number; live: boolean }[] = [];
  const timer: Timer = {
    set: (fn, ms) => { timers.push({ fn, ms, live: true });
      return timers.length - 1; },
    clear: (id) => { timers[id as number]!.live = false; },
  };
  const ctl = new Map<string, ReadableStreamDefaultController<Uint8Array>>();
  const inits: Record<string, unknown>[] = [];
  const fetchFn = async (url: string, init?: Record<string, unknown>) => {
    inits.push(init ?? {});
    if (url === "/missing") return new Response("no", { status: 404 });
    const body = new ReadableStream<Uint8Array>({
      start: (c) => { ctl.set(url, c); },
    });
    return new Response(body, { status: 200 });
  };
  const tick = () => new Promise((r) => setTimeout(r, 5));
  return {
    timer, timers, ctl, inits, fetchFn, tick,
    clock: { now: () => now, advance: (ms: number) => { now += ms; } },
    fire: (i = 0) => timers[i]!.fn(),
    send: async (u: string, n: number) => {
      ctl.get(u)!.enqueue(new Uint8Array(n)); await tick();
    },
    close: async (u: string) => { ctl.get(u)!.close(); await tick(); },
  };
}
const start = (r: ReturnType<typeof rig>, items = MANI) => runLoader(items, {
  fetch: r.fetchFn, timer: r.timer, now: r.clock.now });

describe("the manifest", () => {
  it("needs a url and bytes above zero, and merges repeats", () => {
    expect(() => cleanManifest([{ url: "/x", bytes: 0 }])).toThrow(/bytes/);
    expect(() => cleanManifest([{ url: "", bytes: 9 }])).toThrow(/url/);
    expect(cleanManifest([{ url: "/x", bytes: 5 }, { url: "/x", bytes: 9 }]))
      .toEqual([{ url: "/x", bytes: 9 }]);
  });
  it("the share is bytes over bytes and never goes backward", () => {
    const p = new ByteProgress(MANI);
    p.add("/a.glb", 500);
    expect(p.share).toBeCloseTo(0.125, 5);
    p.setSize("/b.ktx2", 9000);          // the server says it is bigger
    expect(p.share).toBeCloseTo(0.125, 5);   // held, not lowered
    p.add("/b.ktx2", 9000); p.finish("/a.glb");
    expect(p.share).toBe(1);
  });
});

describe("progress is real bytes, never a timer", () => {
  it("follows the bytes, and time passing moves nothing", async () => {
    const r = rig(), run = start(r);
    await r.tick();
    await r.send("/a.glb", 500);
    expect(run.progress.share).toBeCloseTo(0.125, 5);
    r.clock.advance(5000);                   // five seconds of nothing
    await r.tick();
    expect(run.progress.share).toBeCloseTo(0.125, 5);
    await r.send("/b.ktx2", 1500);
    expect(run.progress.share).toBeCloseTo(2000 / 4000, 5);
  });
  it("ends complete at exactly one when every file is read", async () => {
    const r = rig(), run = start(r);
    await r.tick();
    await r.send("/a.glb", 1000); await r.send("/b.ktx2", 3000);
    await r.close("/a.glb"); await r.close("/b.ktx2");
    const res = await run.done;
    expect(res).toMatchObject({ reason: "complete", share: 1, failed: [] });
    expect(res.samples.at(-1)!.share).toBe(1);
    const shares = res.samples.map((s) => s.share);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
  });
  it("a long load keeps its whole run, thinned, ending at one", async () => {
    const r = rig(), run = start(r, [{ url: "/a.glb", bytes: 3000 }]);
    await r.tick();
    for (let i = 0; i < 1000; i++) {
      r.clock.advance(5); r.ctl.get("/a.glb")!.enqueue(new Uint8Array(3));
      if (i % 50 === 0) await r.tick();
    }
    await r.close("/a.glb");
    const res = await run.done;
    expect(res.samples.length).toBeLessThanOrEqual(401);
    expect(res.samples[0]!.t).toBeLessThan(500);
    expect(res.samples.at(-1)).toMatchObject({ share: 1, loaded: 3000 });
  });
  it("asks the browser for low priority", async () => {
    const r = rig(); start(r); await r.tick();
    expect(r.inits.every((i) => i["priority"] === "low")).toBe(true);
  });
  it("a missing file is listed and does not hold the wait", async () => {
    const r = rig();
    const run = start(r, [{ url: "/missing", bytes: 10 },
      { url: "/a.glb", bytes: 100 }]);
    await r.tick();
    await r.send("/a.glb", 100); await r.close("/a.glb");
    const res = await run.done;
    expect(res.reason).toBe("complete");
    expect(res.failed).toEqual(["/missing"]);
  });
});

describe("the hard cap and the skip", () => {
  it("the cap is six seconds and a longer ask is cut to it", () => {
    expect(CAP_MS).toBe(6000);
    const r = rig();
    runLoader(MANI, { fetch: r.fetchFn, timer: r.timer, now: r.clock.now,
      capMs: 60000 });
    expect(r.timers[0]!.ms).toBe(6000);
  });
  it("at the cap the wait ends with what arrived, reads stop",
    async () => {
    const r = rig(), run = start(r);
    await r.tick(); await r.send("/a.glb", 400);
    r.clock.advance(6000); r.fire();
    const res = await run.done;
    expect(res.reason).toBe("capped");
    expect(res.share).toBeCloseTo(0.1, 5);       // honest, not forced to 1
    expect(res.elapsedMs).toBe(6000);
    await r.send("/b.ktx2", 100).catch(() => undefined);
    expect(run.progress.share).toBeCloseTo(0.1, 1);
  });
  it("skip ends it at once, once, and clears the timer", async () => {
    const r = rig(), run = start(r);
    await r.tick(); r.clock.advance(300); run.skip();
    const res = await run.done;
    expect(res).toMatchObject({ reason: "skipped", elapsedMs: 300 });
    expect(r.timers[0]!.live).toBe(false);
    run.skip(); r.fire();                         // nothing changes
    expect((await run.done).reason).toBe("skipped");
  });
});

describe("what is shown, and to whom", () => {
  it("nothing for a repeat visit, a data saver or an empty list", () => {
    expect(planLoader(DESK, MANI, true)).toBeNull();
    expect(planLoader({ ...DESK, saveData: true }, MANI)).toBeNull();
    expect(planLoader(DESK, [])).toBeNull();
  });
  it("full on a desk, phone on a phone, still for reduced motion", () => {
    expect(planLoader(DESK, MANI)!.form).toBe("full");
    expect(planLoader(PHONE, MANI)!.form).toBe("phone");
    expect(planLoader({ ...DESK, reducedMotion: true }, MANI)!.form)
      .toBe("still");
    expect(planLoader(DESK, MANI)!.capMs).toBe(6000);
  });
  it("English and Arabic words and digits", () => {
    expect(words("en").skip).toBe("Skip");
    expect(words("ar").skip).toBe(clientLine("site-words.loader-skip").ar);
    expect(words("ar").busy).toBe(clientLine("site-words.loader-busy").ar);
    expect(filedArabic("site-words.loader-skip")).toMatch(/[\u0600-\u06FF]/);
    expect(percentText(0.426, "en")).toBe("43%");
    expect(percentText(0.426, "ar")).toBe("43%");
    expect(percentText(0.426, "ar", true))
      .toBe(`٤٣${clientLine("site-words.percent-arabic").ar}`);
    expect(percentText(2, "en")).toBe("100%");
    expect(percentText(-1, "en")).toBe("0%");
  });
  it("only the full form animates; the plain bar has no transition", () => {
    const css = shellCss("still");
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const moving = rules.filter((m) => /transition/.test(m[2]!));
    expect(moving.length).toBeGreaterThan(0);
    for (const m of moving) expect(m[1]).toMatch(/data-form=full/);
  });
  it("the strip sits on the logical edge and never covers the page", () => {
    const css = shellCss("full");
    expect(css).toMatch(/inset-inline:0/);
    expect(css).toMatch(/bottom:0/);
    expect(css).not.toMatch(/[;{]inset:0|100v[hw]/);
  });
});
