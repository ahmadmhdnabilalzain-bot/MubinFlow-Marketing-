import { describe, expect, it } from "vitest";
import { createStore } from "../../consent/store";
import { decide, undecided } from "../../consent/state";
import {
  isTyping, leavesTop, mountExit, mountShortcuts, nextHidden,
  scrollFraction, shareLink, shortcutOf, squirclePath, squirclePoints,
  type ShareEnv,
} from "./index";

const URL = "https://example.ae/marina";

describe("share", () => {
  it("uses the native sheet when the browser has one", async () => {
    const seen: string[] = [];
    const env: ShareEnv = { share: async (d) => { seen.push(d.url); } };
    expect(await shareLink({ url: URL }, env)).toBe("shared");
    expect(seen).toEqual([URL]);
  });
  it("falls back to copying the link with no share sheet", async () => {
    const copied: string[] = [];
    const env: ShareEnv = { writeText: async (t) => { copied.push(t); } };
    expect(await shareLink({ url: URL }, env)).toBe("copied");
    expect(copied).toEqual([URL]);
  });
  it("falls back to copy when the sheet cannot take this data", async () => {
    const copied: string[] = [];
    const env: ShareEnv = { share: async () => { throw new Error("x"); },
      canShare: () => false, writeText: async (t) => { copied.push(t); } };
    expect(await shareLink({ url: URL }, env)).toBe("copied");
    expect(copied).toHaveLength(1);
  });
  it("copies when the sheet throws something other than a cancel", async () => {
    const copied: string[] = [];
    const env: ShareEnv = {
      share: async () => { throw new TypeError("not allowed"); },
      writeText: async (t) => { copied.push(t); } };
    expect(await shareLink({ url: URL }, env)).toBe("copied");
  });
  it("treats closing the sheet as a cancel, not a copy", async () => {
    const copied: string[] = [];
    const env: ShareEnv = {
      share: async () => { throw Object.assign(new Error("x"),
        { name: "AbortError" }); },
      writeText: async (t) => { copied.push(t); } };
    expect(await shareLink({ url: URL }, env)).toBe("cancelled");
    expect(copied).toEqual([]);
  });
  it("tries the older copy route, then reports failure", async () => {
    const bad = async (): Promise<void> => { throw new Error("denied"); };
    expect(await shareLink({ url: URL },
      { writeText: bad, execCopy: () => true })).toBe("copied");
    expect(await shareLink({ url: URL },
      { writeText: bad, execCopy: () => false })).toBe("failed");
    expect(await shareLink({ url: URL }, {})).toBe("failed");
  });
});

class FakeDoc extends EventTarget {}
// A page whose key events carry a chosen target (a real event's target
// is always the node it was dispatched at).
class KeyDoc {
  fns = new Set<(e: unknown) => void>();
  addEventListener(_t: string, f: (e: unknown) => void): void {
    this.fns.add(f);
  }
  removeEventListener(_t: string, f: (e: unknown) => void): void {
    this.fns.delete(f);
  }
}
const press = (doc: KeyDoc, key: string, extra: object = {},
  target: unknown = null): { defaultPrevented: boolean } => {
  const e = { key, ctrlKey: false, metaKey: false, altKey: false,
    isComposing: false, target, defaultPrevented: false,
    preventDefault() { e.defaultPrevented = true; }, ...extra };
  for (const f of [...doc.fns]) f(e);
  return e;
};
const field = (tagName: string, extra: object = {}): unknown => ({
  tagName, isContentEditable: false, getAttribute: () => null, ...extra });

describe("shortcuts", () => {
  it("never capture keys typed into fields or editable elements", () => {
    const doc = new KeyDoc(), hits: string[] = [];
    mountShortcuts(doc as unknown as Document, { j: () => hits.push("j") });
    for (const t of [field("INPUT"), field("TEXTAREA"), field("SELECT"),
      field("DIV", { isContentEditable: true }),
      field("DIV", { getAttribute: () => "true" }),
      field("DIV", { getAttribute: (n: string) =>
        n === "role" ? "textbox" : null })]) {
      expect(press(doc, "j", {}, t).defaultPrevented).toBe(false);
    }
    expect(hits).toEqual([]);
  });
  it("fire on the page and swallow the key", () => {
    const doc = new KeyDoc(), hits: string[] = [];
    mountShortcuts(doc as unknown as Document, { j: () => hits.push("j") });
    expect(press(doc, "J", {}, field("BODY")).defaultPrevented).toBe(true);
    expect(hits).toEqual(["j"]);
  });
  it("leave browser and screen-reader chords alone", () => {
    const doc = new KeyDoc(), hits: string[] = [];
    mountShortcuts(doc as unknown as Document, { j: () => hits.push("j") });
    for (const x of [{ ctrlKey: true }, { metaKey: true }, { altKey: true },
      { isComposing: true }]) press(doc, "j", x, field("BODY"));
    expect(hits).toEqual([]);
  });
  it("stop after dispose and skip keys that are not mapped", () => {
    const doc = new KeyDoc(), hits: string[] = [];
    const m = mountShortcuts(doc as unknown as Document,
      { j: () => hits.push("j") });
    expect(press(doc, "q", {}, field("BODY")).defaultPrevented).toBe(false);
    m.dispose(); press(doc, "j", {}, field("BODY"));
    expect(hits).toEqual([]);
    expect(isTyping(null)).toBe(false);
    expect(shortcutOf({ key: "Escape", ctrlKey: false, metaKey: false,
      altKey: false, isComposing: false, target: null })).toBe("Escape");
  });
});

const out = (y: number, related: unknown = null): Event =>
  Object.assign(new Event("mouseout"), { clientY: y,
    relatedTarget: related });

describe("exit intent", () => {
  const store = (): ReturnType<typeof createStore> => {
    const cookies: string[] = [];
    const doc = Object.assign(new FakeDoc(), {
      location: { protocol: "https:" },
      get cookie(): string { return cookies.join(";"); },
      set cookie(v: string) { cookies.splice(0, cookies.length, v); },
    });
    return createStore(doc as unknown as Document);
  };
  it("never fires before the visitor has decided on consent", () => {
    const doc = new FakeDoc(), s = store();
    let shown = 0;
    const ex = mountExit(doc as unknown as Document, s,
      { show: () => shown++ });
    doc.dispatchEvent(out(0));
    doc.dispatchEvent(out(2));
    expect(s.get()).toEqual(undecided());
    expect(shown).toBe(0);
    expect(ex.fired()).toBe(false);
  });
  it("fires once after consent is decided, then stays quiet", () => {
    const doc = new FakeDoc(), s = store();
    let shown = 0;
    const ex = mountExit(doc as unknown as Document, s,
      { show: () => shown++ });
    doc.dispatchEvent(out(0));
    s.set(decide({}));
    doc.dispatchEvent(out(0));
    doc.dispatchEvent(out(0));
    expect(shown).toBe(1);
    expect(ex.fired()).toBe(true);
  });
  it("ignores the pointer moving between page elements or the sides", () => {
    expect(leavesTop({ clientY: 0, relatedTarget: {} }, 8)).toBe(false);
    expect(leavesTop({ clientY: 400, relatedTarget: null }, 8)).toBe(false);
    expect(leavesTop({ clientY: 3, relatedTarget: null }, 8)).toBe(true);
  });
});

describe("progress and hide", () => {
  it("runs 0 to 1 over the scrollable height only", () => {
    expect(scrollFraction(0, 3000, 1000)).toBe(0);
    expect(scrollFraction(1000, 3000, 1000)).toBe(0.5);
    expect(scrollFraction(9000, 3000, 1000)).toBe(1);
    expect(scrollFraction(50, 800, 1000)).toBe(0);
  });
  it("hides on a scroll down, returns on a scroll up or near the top", () => {
    expect(nextHidden(200, 300, false)).toBe(true);
    expect(nextHidden(300, 250, true)).toBe(false);
    expect(nextHidden(500, 503, true)).toBe(true);
    expect(nextHidden(500, 503, false)).toBe(false);
    expect(nextHidden(60, 120, true, { revealAt: 80 })).toBe(true);
    expect(nextHidden(60, 70, true)).toBe(false);
  });
});

describe("squircle clip", () => {
  const sizes: [number, number][] = [[48, 48], [320, 180], [1200, 630],
    [90, 400]];
  for (const [w, h] of sizes) {
    it(`fits and rounds a ${w} by ${h} box`, () => {
      const pts = squirclePoints(w, h);
      const r = Math.min(w, h) * 0.28;
      for (const [x, y] of pts) {
        expect(x).toBeGreaterThanOrEqual(-1e-9);
        expect(x).toBeLessThanOrEqual(w + 1e-9);
        expect(y).toBeGreaterThanOrEqual(-1e-9);
        expect(y).toBeLessThanOrEqual(h + 1e-9);
      }
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      expect(Math.min(...xs)).toBeCloseTo(0, 6);
      expect(Math.max(...xs)).toBeCloseTo(w, 6);
      expect(Math.min(...ys)).toBeCloseTo(0, 6);
      expect(Math.max(...ys)).toBeCloseTo(h, 6);
      // No point sits in the square corner: it is cut away.
      expect(pts.some(([x, y]) => x < r * 0.1 && y < r * 0.1)).toBe(false);
      // The shape is mirror-symmetric left to right.
      const key = (p: [number, number]): string =>
        `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
      const set = new Set(pts.map(key));
      for (const [x, y] of pts) expect(set.has(key([w - x, y]))).toBe(true);
      expect(squirclePath(w, h).startsWith("polygon(")).toBe(true);
    });
  }
  it("caps the radius at half the shorter side", () => {
    const pts = squirclePoints(40, 100, { radius: 500 });
    expect(Math.min(...pts.map((p) => p[0]))).toBeCloseTo(0, 6);
    expect(pts.every(([x]) => x >= 0 && x <= 40)).toBe(true);
  });
});

describe("review: exit intent on a touch screen", () => {
  it("never mounts where the primary input cannot hover", () => {
    const doc = Object.assign(new FakeDoc(), { defaultView: {
      matchMedia: () => ({ matches: true }) } });
    const s = createStore(Object.assign(new FakeDoc(), {
      location: { protocol: "https:" }, cookie: "" }) as unknown as Document);
    s.set(decide({}));
    let shown = 0;
    const ex = mountExit(doc as unknown as Document, s,
      { show: () => shown++ });
    doc.dispatchEvent(out(0));
    expect(shown).toBe(0);
    expect(ex.fired()).toBe(false);
  });
});
