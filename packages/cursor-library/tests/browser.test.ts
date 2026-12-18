// The cursors in a real browser (headless Chromium): every one draws
// something, the moving ones move, settings reach the picture, the
// runtime stays off when it must, and page-element cursors undo what
// they did.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { MARKETING_CURSORS } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

type St = { ink: number; hash: number };
const KEYS = [{ t: 0, x: 50, y: 150 }, { t: 0.5, x: 150, y: 90 },
  { t: 1.0, x: 260, y: 170 }, { t: 1.5, x: 340, y: 110 },
  { t: 1.7, x: 340, y: 110, down: true }, { t: 2.0, x: 340, y: 110,
    down: true }, { t: 2.1, x: 340, y: 110 }, { t: 2.4, x: 300, y: 140 }];
const DOM = ["magnetic", "liquid-glass", "liquid-glass-trail",
  "variable-type"];
const measure = (id: string, s: object | null, shots: number[],
  keys: object[] = KEYS) => page.evaluate(([i, st, sh, k, d]) =>
  (globalThis as never as { LIVE: { measure: (...a: unknown[]) =>
    unknown[] } }).LIVE.measure(i, st, { w: 400, h: 260, keys: k,
    bg: "#10151c" }, sh, d) as St[],
  [id, s, shots, keys, DOM.includes(id)] as const);

describe.skipIf(!has)("every cursor, in a browser", () => {
  for (const c of MARKETING_CURSORS.filter((x) => !DOM.includes(x.id))) {
    it(`${c.id}: draws something and does not throw`, async () => {
      const r = await measure(c.id, null, [1.0, 1.75, 2.4]);
      expect(Math.max(...r.map((x) => x.ink))).toBeGreaterThan(20);
    }, 30_000);
  }
  for (const c of MARKETING_CURSORS.filter((x) => x.kind !== "pointer"
    && !DOM.includes(x.id))) {
    it(`${c.id}: moves between two moments`, async () => {
      const r = await measure(c.id, null, [1.0, 1.4, 2.4]);
      expect(new Set(r.map((x) => x.hash)).size).toBeGreaterThan(1);
    }, 30_000);
  }
});

describe.skipIf(!has)("settings reach the picture", () => {
  it("a colour change changes the silk ribbon", async () => {
    const a = await measure("silky", null, [1.0]);
    const b = await measure("silky", { colour0: "#ff0000",
      colour1: "#00ff00" }, [1.0]);
    expect(a[0]!.hash).not.toBe(b[0]!.hash);
  });
  it("more echoes draw more ghost arrows", async () => {
    const lo = await measure("ghost", { frames: 2 }, [1.0]);
    const hi = await measure("ghost", { frames: 16 }, [1.0]);
    expect(hi[0]!.ink).toBeGreaterThan(lo[0]!.ink);
  });
  it("size scales a pointer", async () => {
    const lo = await measure("aero-arrow", { size: 0.5 }, [1.0]);
    const hi = await measure("aero-arrow", { size: 2 }, [1.0]);
    expect(hi[0]!.ink).toBeGreaterThan(lo[0]!.ink * 3);
  });
  it("the mode setting changes the particle web", async () => {
    const a = await measure("particle-web", { mode: 0 }, [2.4]);
    const b = await measure("particle-web", { mode: 2 }, [2.4]);
    expect(a[0]!.hash).not.toBe(b[0]!.hash);
  });
  it("tear changes the cloth after a hard pull", async () => {
    const pull = [{ t: 0, x: 200, y: 20 }, { t: 0.2, x: 200, y: 20,
      down: true }, { t: 1.2, x: 200, y: 400, down: true }];
    const a = await measure("cloth", { tear: false }, [1.2], pull);
    const b = await measure("cloth", { tear: true }, [1.2], pull);
    expect(a[0]!.hash).not.toBe(b[0]!.hash);
  });
  it("the words setting changes the tape", async () => {
    const a = await measure("text-flag", { words: "AAAA" }, [1.0]);
    const b = await measure("text-flag", { words: "OOOO" }, [1.0]);
    expect(a[0]!.hash).not.toBe(b[0]!.hash);
  });
});

describe.skipIf(!has)("a cursor that stays inside its stage", () => {
  it("draws nothing before the pointer arrives", async () => {
    const r = await measure("aero-arrow", null, [0.3],
      [{ t: 5, x: 50, y: 50 }]);
    expect(r[0]!.ink).toBe(0);
  });
});

type Dom = { before: string; during: string; after: string };
describe.skipIf(!has)("cursors that move page elements", () => {
  const run = <T,>(fn: string) => page.evaluate(fn) as Promise<T>;
  it("magnetic leans a button and puts it back", async () => {
    const r = await run<{ before: string; during: string; after: string }>(
      `(() => { const L = globalThis.LIVE, st = L.makeStage(400, 260);
      const b = st.querySelector("[data-magnetic]");
      const before = b.style.transform;
      const [during] = L.film("magnetic", null, { w: 400, h: 260, keys:
        [{ t: 0, x: 140, y: 150 }, { t: 1, x: 140, y: 150 }] }, [0.9],
        false, () => b.style.transform, st);
      const after = b.style.transform; st.remove();
      return { before, during, after }; })()`);
    expect(r.before).toBe("");
    expect(r.during).toMatch(/translate\(/);
    expect(r.after).toBe("");
  });
  it("variable-type changes weights and restores the headline",
    async () => {
      const r = await run<{ weights: number; restored: boolean }>(`(() => {
        const L = globalThis.LIVE, st = L.makeStage(400, 260);
        const h = st.querySelector("h1"), html = h.innerHTML;
        const [ws] = L.film("variable-type", null, { w: 400, h: 260, keys:
          [{ t: 0, x: 60, y: 50 }, { t: 1, x: 60, y: 50 }] }, [0.9],
          false, () => new Set([...h.querySelectorAll("span")].map((s) =>
            s.style.fontVariationSettings)).size, st);
        const restored = h.innerHTML === html; st.remove();
        return { weights: ws, restored }; })()`);
      expect(r.weights).toBeGreaterThan(2);
      expect(r.restored).toBe(true);
    });
  it("the glass lens adds an element and removes it on stop",
    async () => {
      const r = await run<{ during: number; after: number }>(`(() => {
        const L = globalThis.LIVE, st = L.makeStage(400, 260);
        const n0 = st.children.length;
        const [during] = L.film("liquid-glass", null, { w: 400, h: 260,
          keys: [{ t: 0, x: 60, y: 50 }, { t: 1, x: 60, y: 50 }] }, [0.5],
          false, () => st.children.length - n0, st);
        const after = st.children.length - n0; st.remove();
        return { during, after }; })()`);
      expect(r.during).toBe(2);
      expect(r.after).toBe(0);
    });
});

type Run = { mode: string; reason: string | null; canvases: number;
  frames: number; cursor: string; after: number; cursorAfter: string };
describe.skipIf(!has)("the runtime on a real page", () => {
  const stage = (hints: string, opts = "{}") => page.evaluate(`(async () => {
    const L = globalThis.LIVE, st = document.createElement("div");
    st.style.cssText = "width:400px;height:260px;background:#10151c";
    document.body.append(st);
    const m = L.marketingMountCursor(st, "aero-arrow", Object.assign(
      { hints: ${hints} }, ${opts}));
    if (m.mode === "live") { const r = st.getBoundingClientRect();
      for (const [x, y] of [[40, 40], [120, 90], [200, 120]])
        st.dispatchEvent(new PointerEvent("pointermove", { clientX:
          r.left + x, clientY: r.top + y, pointerType: "mouse",
          bubbles: true }));
      await new Promise((r) => setTimeout(r, 400)); }
    const out = { mode: m.mode, reason: m.reason,
      canvases: st.querySelectorAll("canvas").length, frames: m.frames,
      cursor: st.style.cursor };
    m.stop(); const after = st.querySelectorAll("canvas").length;
    const cursorAfter = st.style.cursor; st.remove();
    return Object.assign(out, { after, cursorAfter }); })()`) as
    Promise<Run>;
  it("runs, replaces the pointer while inside and cleans up", async () => {
    const r = await stage("{ reducedMotion: false, coarsePointer: false }");
    expect(r.mode).toBe("live");
    expect(r.canvases).toBe(1);
    expect(r.frames).toBeGreaterThan(3);
    expect(r.cursor).toBe("none");
    expect(r.after).toBe(0);
    expect(r.cursorAfter).toBe("");
  });
  it("stays off for reduced motion, touch and low power", async () => {
    for (const [h, why] of [["{ reducedMotion: true }", "reduced-motion"],
      ["{ coarsePointer: true, reducedMotion: false }", "touch"],
      ["{ saveData: true, reducedMotion: false }", "low-power"]] as const) {
      const r = await stage(h);
      expect(r.mode).toBe("off");
      expect(r.reason).toBe(why);
      expect(r.canvases).toBe(0);
    }
  });
  it("gives the native pointer back when frames run long", async () => {
    const r = await stage("{ reducedMotion: false, coarsePointer: false }",
      "{ budget: { frameMs: 0.0001, window: 4, maxSlow: 2 } }");
    expect(r.mode).toBe("off");
    expect(r.reason).toBe("slow");
    expect(r.cursor).toBe("");
  });
});
