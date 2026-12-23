import { describe, expect, it } from "vitest";
import {
  chapterAt, cleanManifest, createBank, createChapterTracker, createGate,
  duckPlan, manifestFiles, mountAudio, planAudio, renderPad, renderTone,
  type CtxLike, type ManifestItem,
} from "../src/web-b/audio";
import type { Env } from "../src/capabilities";
import { clientGroupShown, clientLine }
  from "../../../org/client-arabic/lines";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };
const TONE = { freq: 660, ms: 120, wave: "sine" as const, gain: 0.2 };
const PAD = { freqs: [110, 165], seconds: 2, gain: 0.3 };
const ITEMS: ManifestItem[] = [
  { id: "hover", role: "cue", tone: TONE },
  { id: "click", role: "cue", tone: { ...TONE, freq: 440, slideTo: 880 } },
  { id: "chapter", role: "cue", url: "/s/chapter.ogg", bytes: 4000 },
  { id: "bed", role: "bed", pad: PAD },
];

// A stand-in for Web Audio that records every call on every node.
class P { value = 0; log: [string, number, number][] = [];
  setValueAtTime(v: number, t: number) { this.value = v;
    this.log.push(["set", v, t]); }
  linearRampToValueAtTime(v: number, t: number) { this.value = v;
    this.log.push(["ramp", v, t]); }
  cancelScheduledValues(t: number) { this.log.push(["cancel", 0, t]); } }
function fakeCtx(decode: () => Promise<unknown> = async () => ({
  duration: 1 })) {
  const made: { kind: string; node: Record<string, unknown> }[] = [];
  const ctx = {
    sampleRate: 8000, currentTime: 0, destination: { id: "out" },
    state: "suspended", made, calls: [] as string[],
    createBuffer: (_c: number, n: number, r: number) => ({
      duration: n / r, data: null as Float32Array | null,
      copyToChannel(d: Float32Array) { this.data = d; } }),
    decodeAudioData: decode,
    createGain() { const n = { gain: new P(), to: [] as unknown[],
      connect(x: unknown) { n.to.push(x); } };
      made.push({ kind: "gain", node: n }); return n; },
    createBufferSource() { const n = { buffer: null, loop: false,
      started: 0, stopped: 0, to: [] as unknown[], onended: null,
      connect(x: unknown) { n.to.push(x); },
      start() { n.started++; }, stop() { n.stopped++; } };
      made.push({ kind: "source", node: n }); return n; },
    async resume() { ctx.calls.push("resume"); ctx.state = "running"; },
    async suspend() { ctx.calls.push("suspend"); ctx.state = "suspended"; },
    async close() { ctx.calls.push("close"); },
  };
  return ctx as unknown as CtxLike & { made: typeof made;
    calls: string[] };
}

// A bare document: listeners, a body that collects the toggle.
function fakeDoc() {
  const ls = new Map<string, ((e: unknown) => void)[]>();
  const body = { kids: [] as unknown[], append(x: unknown) {
    this.kids.push(x); } };
  const btn = { style: { cssText: "" }, attrs: {} as Record<string, string>,
    textContent: "", dir: "", type: "", className: "",
    ls: [] as (() => void)[],
    setAttribute(k: string, v: string) { this.attrs[k] = v; },
    addEventListener(_: string, f: () => void) { this.ls.push(f); },
    remove() { body.kids = []; } };
  const doc = { hidden: false, body, defaultView: {
    AudioContext: function () {} } as unknown,
    createElement: () => btn,
    addEventListener(t: string, f: (e: unknown) => void) {
      ls.set(t, [...(ls.get(t) ?? []), f]); },
    removeEventListener(t: string, f: (e: unknown) => void) {
      ls.set(t, (ls.get(t) ?? []).filter((x) => x !== f)); },
    fire(t: string, e: unknown) { (ls.get(t) ?? []).forEach((f) => f(e)); } };
  return { doc: doc as unknown as Document, btn, raw: doc };
}
const files = async () => new Response(new Uint8Array(8), { status: 200 });

describe("the manifest", () => {
  it("keeps good items, drops duplicates and bad sources", () => {
    const out = cleanManifest([...ITEMS, { id: "hover", role: "cue",
      tone: TONE }, { id: "x", role: "cue" },
    { id: "Bad Id", role: "cue", tone: TONE },
    { id: "js", role: "cue", url: "javascript:alert(1)" },
    { id: "both", role: "cue", url: "/a.ogg", tone: TONE },
    { id: "tonebed", role: "bed", tone: TONE },
    { id: "padcue", role: "cue", pad: PAD },
    { id: "loud", role: "cue", tone: { ...TONE, gain: 3 } },
    { id: "abs", role: "cue", url: "https://cdn.example.ae/a.ogg" }]);
    expect(out.map((i) => i.id)).toEqual(["hover", "click", "chapter",
      "bed", "abs"]);
  });
  it("lists the files, and only the files, with their sizes", () => {
    expect(manifestFiles(ITEMS)).toEqual([{ url: "/s/chapter.ogg",
      bytes: 4000 }]);
  });
});

describe("what is made in code", () => {
  it("a cue rises from and falls to silence, within its gain", () => {
    const d = renderTone({ ...TONE, wave: "square" }, 8000);
    expect(d.length).toBe(960);
    expect(Math.abs(d[0]!)).toBeLessThan(0.01);
    expect(Math.abs(d[d.length - 1]!)).toBeLessThan(0.01);
    expect(Math.max(...d.map(Math.abs))).toBeLessThanOrEqual(0.2 + 1e-6);
    expect(Math.max(...d.map(Math.abs))).toBeGreaterThan(0.1);
  });
  it("a slide changes the pitch: more zero crossings", () => {
    const flat = renderTone({ ...TONE, ms: 400 }, 8000);
    const up = renderTone({ ...TONE, ms: 400, slideTo: 1320 }, 8000);
    const z = (a: Float32Array) => a.reduce((n, v, i) => n +
      (i && a[i - 1]! * v < 0 ? 1 : 0), 0);
    expect(z(up)).toBeGreaterThan(z(flat) * 1.3);
  });
  it("a bed loops without a seam: the end runs into the start", () => {
    const d = renderPad(PAD, 8000);
    expect(d.length).toBe(16000);
    const step = Math.max(...d.slice(1).map((v, i) => Math.abs(v - d[i]!)));
    expect(Math.abs(d[0]! - d[d.length - 1]!)).toBeLessThanOrEqual(step);
    expect(Math.max(...d.map(Math.abs))).toBeLessThanOrEqual(0.3 + 1e-6);
  });
});

describe("the bank", () => {
  it("makes code sounds without any fetch", async () => {
    let n = 0;
    const bank = createBank(fakeCtx(), ITEMS.filter((i) => !i.url),
      { fetch: (async () => { n++; return files(); }) as never,
        files: true });
    await bank.load();
    expect(bank.loaded().sort()).toEqual(["bed", "click", "hover"]);
    expect(n).toBe(0);
  });
  it("a failed decode is reported and the item stays silent", async () => {
    const bank = createBank(fakeCtx(async () => { throw new Error(
      "bad data"); }), ITEMS, { fetch: files as never, files: true });
    await bank.load();
    expect(bank.get("chapter")).toBeNull();
    expect(bank.failed()).toEqual([{ id: "chapter", why: "bad data" }]);
    expect(bank.get("hover")).not.toBeNull();
  });
  it("a bad status and a network error are reasons, not throws", async () => {
    const miss = createBank(fakeCtx(), ITEMS, { files: true,
      fetch: (async () => new Response("", { status: 404 })) as never });
    await miss.load();
    expect(miss.failed()[0]!.why).toBe("HTTP 404");
    const down = createBank(fakeCtx(), ITEMS, { files: true,
      fetch: (async () => { throw new TypeError("offline"); }) as never });
    await down.load();
    expect(down.failed()[0]!.why).toBe("offline");
  });
  it("a slow server is cut off at the time limit", async () => {
    const hang = ((_u: string, init: { signal: AbortSignal }) =>
      new Promise((_r, rej) => init.signal.addEventListener("abort", () =>
        rej(Object.assign(new Error("x"), { name: "AbortError" }))))) as never;
    const bank = createBank(fakeCtx(), ITEMS, { fetch: hang, files: true,
      timeoutMs: 30 });
    await bank.load();
    expect(bank.failed()).toEqual([{ id: "chapter", why: "timed out" }]);
  });
  it("with files off only code sounds load", async () => {
    let n = 0;
    const bank = createBank(fakeCtx(), ITEMS, { files: false,
      fetch: (async () => { n++; return files(); }) as never });
    await bank.load();
    expect(n).toBe(0);
    expect(bank.failed()[0]!.why).toBe("files not loaded");
    expect(bank.loaded()).toContain("hover");
  });
});

describe("chapters, the gate and the duck", () => {
  const CH = [{ id: "a", from: 0, to: 0.4 }, { id: "b", from: 0.4, to: 1 }];
  it("finds the chapter for a scroll share, foot included", () => {
    expect(chapterAt(CH, 0)).toBe("a");
    expect(chapterAt(CH, 0.4)).toBe("b");
    expect(chapterAt(CH, 1)).toBe("b");
    expect(chapterAt(CH, 1.7)).toBe("b");
    expect(chapterAt([{ id: "a", from: 0.2, to: 0.4 }], 0.1)).toBeNull();
  });
  it("a tracker leaves one chapter before it enters the next", () => {
    const seen: string[] = [];
    const t = createChapterTracker(CH, (e) => seen.push(
      `${e.type}:${e.id}`));
    [0.1, 0.2, 0.5, 0.9, 0.3].forEach((p) => t.update(p));
    expect(seen).toEqual(["enter:a", "leave:a", "enter:b", "leave:b",
      "enter:a"]);
  });
  it("the gate drops a repeat inside the gap, per cue", () => {
    const ok = createGate(100);
    expect([ok("a", 0), ok("a", 50), ok("b", 50), ok("a", 100)])
      .toEqual([true, false, true, true]);
  });
  it("the duck drops fast, holds for the cue, then returns slowly", () => {
    const s = duckPlan(10, 0.22, 0.12, { rest: 0.22, low: 0.044,
      attackS: 0.08, releaseS: 0.5 });
    expect(s).toEqual([{ at: 10, value: 0.22 }, { at: 10.08, value: 0.044 },
      { at: 10.12, value: 0.044 }, { at: 10.62, value: 0.22 }]);
    const long = duckPlan(0, 1, 0.01, { rest: 1, low: 0.2, attackS: 0.08,
      releaseS: 0.5 });
    expect(long[2]!.at).toBe(0.08);          // never ends before it starts
  });
});

describe("the plan for each reader", () => {
  it("full, phone and reduced motion differ as stated", () => {
    expect(planAudio(DESK)).toMatchObject({ form: "full", bed: true,
      hover: true, chapters: true, files: true });
    expect(planAudio({ ...DESK, coarsePointer: true, width: 390 }))
      .toMatchObject({ form: "phone", hover: false, bed: true });
    expect(planAudio({ ...DESK, reducedMotion: true })).toMatchObject({
      form: "still", bed: false, hover: false, chapters: false });
    expect(planAudio({ ...DESK, saveData: true }).files).toBe(false);
  });
});

describe("mountAudio: consent first", () => {
  function rig(extra: Partial<Parameters<typeof mountAudio>[0]> = {},
    decode?: () => Promise<unknown>) {
    const ctx = fakeCtx(decode);
    let fetched = 0, built = 0;
    const d = fakeDoc();
    const h = mountAudio({ items: ITEMS, env: DESK, lang: "en", doc: d.doc,
      createContext: () => { built++; return ctx; },
      fetch: (async () => { fetched++; return files(); }) as never,
      bindings: [{ cue: "hover", on: "hover", selector: ".card" },
        { cue: "click", on: "click", selector: "button.buy" }],
      ...extra });
    return { ctx, h, d, counts: () => ({ fetched, built }) };
  }
  const target = (cls: string, el = "div") => ({ closest: (s: string) =>
    (s === cls || s === `${el}${cls}`) ? { contains: () => false } : null });

  it("is silent and builds nothing before the toggle", () => {
    const { ctx, h, d, counts } = rig();
    expect(h.enabled()).toBe(false);
    expect(d.btn.attrs["aria-pressed"]).toBe("false");
    expect(h.play("click")).toBe(false);
    d.raw.fire("click", { target: target("button.buy", "button") });
    expect(counts()).toEqual({ fetched: 0, built: 0 });
    expect(ctx.made).toHaveLength(0);
    expect(h.report().played).toBe(0);
  });
  it("the toggle starts the context, loads files and starts the bed",
    async () => {
      const { ctx, h, d, counts } = rig();
      expect(await h.toggle()).toBe(true);
      expect(d.btn.attrs["aria-pressed"]).toBe("true");
      expect(d.btn.textContent).toBe("Sound on");
      expect(counts()).toEqual({ fetched: 1, built: 1 });
      expect(ctx.calls).toContain("resume");
      const r = h.report();
      expect(r.bed).toBe("playing");
      expect(r.loaded.sort()).toEqual(["bed", "chapter", "click", "hover"]);
      const bed = ctx.made.filter((m) => m.kind === "source")[0]!.node;
      expect(bed["loop"]).toBe(true);
      expect(bed["started"]).toBe(1);
    });
  it("cues play on hover and click and the bed ducks under them",
    async () => {
      const { ctx, h, d } = rig();
      await h.toggle();
      d.raw.fire("pointerover", { target: target(".card"),
        relatedTarget: null });
      ctx.currentTime = 1;
      d.raw.fire("click", { target: target("button.buy", "button") });
      expect(h.report().played).toBe(2);
      const g = h.nodes()!;
      const ramps = (g.bed.gain as unknown as { log: [string, number,
        number][] }).log.filter((l) => l[0] === "ramp");
      expect(ramps.length).toBe(6);                // 3 steps per cue
      expect(Math.min(...ramps.map((r) => r[1]))).toBeLessThan(0.22 * 0.3);
      const cue = ctx.made.filter((m) => m.kind === "source").slice(1);
      expect(cue.map((c) => c.node["to"] as unknown[])
        .every((to) => to[0] === g.cue)).toBe(true);
    });
  it("the graph runs bed and cues through one master to the output",
    async () => {
      const { ctx, h } = rig();
      await h.toggle();
      const g = h.nodes()!;
      expect((g.bed as unknown as { to: unknown[] }).to).toEqual([g.master]);
      expect((g.cue as unknown as { to: unknown[] }).to).toEqual([g.master]);
      expect((g.master as unknown as { to: unknown[] }).to).toEqual([
        ctx.destination]);
      expect(g.master.gain.value).toBe(0.6);
    });
  it("a hover inside the same element does not sound twice", async () => {
    const { ctx, h, d } = rig();
    await h.toggle();
    const inner = { closest: () => ({ contains: () => true }) };
    d.raw.fire("pointerover", { target: inner, relatedTarget: {} });
    expect(h.report().played).toBe(0);
    ctx.currentTime = 5;
    d.raw.fire("pointerover", { target: target(".card"),
      relatedTarget: null });
    expect(h.report().played).toBe(1);
  });
  it("only manifest cues sound: a bed or an unknown id does not", async () => {
    const { h } = rig();
    await h.toggle();
    expect([h.play("bed"), h.play("nothing"), h.play("hover")])
      .toEqual([false, false, true]);
  });
  it("a decode failure leaves the page silent, with no throw", async () => {
    const { ctx, h } = rig({ items: [{ id: "chapter", role: "cue",
      url: "/s/c.ogg" }, { id: "bed", role: "bed", url: "/s/bed.ogg" }] },
    async () => { throw new Error("EncodingError"); });
    await expect(h.toggle()).resolves.toBe(true);
    expect(h.play("chapter")).toBe(false);
    expect(h.report().bed).toBe("failed");
    expect(h.report().failed.map((f) => f.id).sort()).toEqual(["bed",
      "chapter"]);
    expect(ctx.made.filter((m) => m.kind === "source")).toHaveLength(0);
  });
  it("toggling off stops the bed and silences cues", async () => {
    const { ctx, h } = rig();
    await h.toggle();
    await h.toggle();
    expect(h.report().bed).toBe("off");
    expect(ctx.calls).toContain("suspend");
    expect(h.play("hover")).toBe(false);
  });
  it("reduced motion: no bed, no hover, click cues still play", async () => {
    const { h, d } = rig({ env: { ...DESK, reducedMotion: true } });
    expect(h.form).toBe("still");
    await h.toggle();
    expect(h.report().bed).toBe("none");
    d.raw.fire("pointerover", { target: target(".card"),
      relatedTarget: null });
    expect(h.report().played).toBe(0);
    d.raw.fire("click", { target: target("button.buy", "button") });
    expect(h.report().played).toBe(1);
  });
  it("a data saver fetches no file", async () => {
    const { h, counts } = rig({ env: { ...DESK, saveData: true } });
    await h.toggle();
    expect(counts().fetched).toBe(0);
    expect(h.report().loaded).toContain("hover");
  });
  it("Arabic: right-to-left toggle with Arabic words", () => {
    const { d } = rig({ lang: "ar" });
    expect(d.btn.dir).toBe(clientGroupShown("site-words.sound-on")
      ? "rtl" : "ltr");
    expect(d.btn.textContent)
      .toBe(clientLine("site-words.sound-off").ar);
    expect(d.btn.style.cssText).toContain("inset-inline-end");
  });
  it("no Web Audio or an empty manifest: an off handle", async () => {
    const d = fakeDoc();
    (d.raw as { defaultView: unknown }).defaultView = {};
    const none = mountAudio({ items: ITEMS, env: DESK, lang: "en",
      doc: d.doc });
    expect(none.form).toBe("off");
    expect(await none.toggle()).toBe(false);
    expect(mountAudio({ items: [], env: DESK, lang: "en", doc: fakeDoc().doc,
      createContext: () => fakeCtx() }).form)
      .toBe("off");
  });
  it("dispose removes the toggle and closes the context", async () => {
    const { ctx, h, d } = rig();
    await h.toggle();
    h.dispose();
    expect(d.btn.ls.length).toBe(1);
    expect(d.raw.body.kids).toHaveLength(0);
    expect(ctx.calls).toContain("close");
    expect(h.enabled()).toBe(false);
  });
});
