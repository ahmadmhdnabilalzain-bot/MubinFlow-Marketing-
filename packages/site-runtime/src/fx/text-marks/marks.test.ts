import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { bundle, launch, openWith } from "./harness";
import { mergeLineRects, startEdge } from "./lines";
import { contrastRatio, legibleMark, markContrast, parseHex, FLOOR,
  type MarkKind, type Palette } from "./contrast";

let b: Browser, js: string;
beforeAll(async () => { js = await bundle(); b = await launch(); });
afterAll(async () => { await b.close(); });

const EN = `<p id="p" style="width:260px;font:20px/1.5 serif;margin:0">
  Dubai <b>homes</b> that sell fast with a launch plan built for the
  Marina and Downtown buyers who decide in a week.</p>`;
const AR = `<p id="p" dir="rtl" lang="ar" style="width:200px;
  font:20px/1.6 serif;margin:0">نقدّم لك خطة تسويق عقاري متكاملة
  في دبي تصل إلى المشترين المناسبين بسرعة</p>`;

describe("line boxes (pure)", () => {
  it("joins pieces on one line and splits lines", () => {
    const r = mergeLineRects([
      { left: 50, top: 40, right: 90, bottom: 60 },
      { left: 0, top: 0, right: 30, bottom: 20 },
      { left: 30, top: 1, right: 60, bottom: 19 },
      { left: 70, top: 0, right: 70.2, bottom: 20 },
    ]);
    expect(r).toEqual([
      { left: 0, top: 0, right: 60, bottom: 20 },
      { left: 50, top: 40, right: 90, bottom: 60 },
    ]);
  });
  it("starts at the right for right-to-left text", () => {
    expect(startEdge("rtl")).toBe("right");
    expect(startEdge("ltr")).toBe("left");
  });
});

describe("mark follows wrapped lines", () => {
  it("makes one box per line fragment inside the phrase", async () => {
    const p = await openWith(b, js, EN, { width: 1440 });
    const r = await p.evaluate((): { lines: number; col: number;
      boxes: { t: number; w: number; r: number }[] } => {
      const el = document.getElementById("p")!;
      const TM = (window as never as { TM: { markPhrase: Function;
        findRange: Function } }).TM;
      const ph = "launch plan built for the Marina and Downtown";
      const tops = new Set([...TM.findRange(el, ph).getClientRects()]
        .map((q: DOMRect) => Math.round(q.top / 10)));
      const h = TM.markPhrase(el, ph, { animate: false });
      return { lines: tops.size, boxes: h.boxes.map((x: HTMLElement) => {
        const q = x.getBoundingClientRect();
        return { t: q.top, w: q.width, r: q.right };
      }), col: el.getBoundingClientRect().right };
    });
    expect(r.boxes.length).toBe(r.lines);
    expect(r.boxes.length).toBeGreaterThanOrEqual(2);
    expect(new Set(r.boxes.map((x) => Math.round(x.t))).size)
      .toBe(r.boxes.length);
    r.boxes.forEach((x) => {
      expect(x.w).toBeGreaterThan(20);
      expect(x.r).toBeLessThanOrEqual(r.col + 4);
    });
    await p.context().close();
  });
  it("matches each line's text rect and not the full block", async () => {
    const p = await openWith(b, js, EN);
    const r = await p.evaluate(() => {
      const el = document.getElementById("p")!;
      const TM = (window as never as { TM: { markPhrase: Function;
        findRange: Function } }).TM;
      const rects = [...TM.findRange(el, "Marina and Downtown buyers")
        .getClientRects()] as DOMRect[];
      const h = TM.markPhrase(el, "Marina and Downtown buyers",
        { animate: false });
      return { n: rects.length, boxes: h.boxes.length,
        wBox: el.getBoundingClientRect().width,
        widest: Math.max(...h.boxes.map((x: HTMLElement) =>
          x.getBoundingClientRect().width)) };
    });
    expect(r.boxes).toBeGreaterThanOrEqual(1);
    expect(r.widest).toBeLessThan(r.wBox);
    await p.context().close();
  });
  it("re-lays the boxes when the width changes", async () => {
    const p = await openWith(b, js, EN);
    const n = await p.evaluate(async () => {
      const el = document.getElementById("p")!;
      const TM = (window as never as { TM: { markPhrase: Function } }).TM;
      const h = TM.markPhrase(el, "launch plan built for the Marina",
        { animate: false });
      const before = h.boxes.length;
      el.style.width = "900px";
      await new Promise((r) => setTimeout(r, 200));
      return [before, h.boxes.length];
    });
    expect(n[0]).toBeGreaterThan(n[1]!);
    await p.context().close();
  });
});

describe("the sweep survives the first frames", () => {
  it("keeps the same boxes and a running animation", async () => {
    const p = await openWith(b, js, EN);
    const r = await p.evaluate(async () => {
      const TM = (window as never as { TM: { markPhrase: Function } }).TM;
      const h = TM.markPhrase(document.getElementById("p")!, "Dubai",
        { duration: 800 });
      const box = h.boxes[0];
      await new Promise((x) => setTimeout(x, 200));
      return { same: box === h.boxes[0], state: h.animations[0]
        .playState, attached: box.isConnected };
    });
    expect(r).toEqual({ same: true, state: "running", attached: true });
    await p.context().close();
  });
});

describe("right to left start edge", () => {
  it("grows from the right edge of the line", async () => {
    const p = await openWith(b, js, AR);
    const r = await p.evaluate(() => {
      const el = document.getElementById("p")!;
      const TM = (window as never as { TM: { markPhrase: Function } }).TM;
      const h = TM.markPhrase(el, "خطة تسويق عقاري", { duration: 1000 });
      const a: Animation = h.animations[0];
      a.pause();
      const first = h.boxes[0] as HTMLElement;
      a.currentTime = 0;
      const end = first.getBoundingClientRect();
      a.currentTime = 60;
      const mid = first.getBoundingClientRect();
      a.finish();
      const full = first.getBoundingClientRect();
      return { origin: first.style.transformOrigin,
        midRight: mid.right, fullRight: full.right, midLeft: mid.left,
        fullLeft: full.left, endW: end.width, n: h.boxes.length };
    });
    expect(r.origin.startsWith("right")).toBe(true);
    expect(Math.abs(r.midRight - r.fullRight)).toBeLessThan(0.5);
    expect(r.midLeft).toBeGreaterThan(r.fullLeft + 2);
    await p.context().close();
  });
  it("grows from the left for left to right text", async () => {
    const p = await openWith(b, js, EN);
    const o = await p.evaluate(() => {
      const TM = (window as never as { TM: { markPhrase: Function } }).TM;
      const h = TM.markPhrase(document.getElementById("p")!, "Dubai");
      return h.boxes[0].style.transformOrigin as string;
    });
    expect(o.startsWith("left")).toBe(true);
    await p.context().close();
  });
});

describe("reduced motion", () => {
  it("shows the mark whole with no animation", async () => {
    const p = await openWith(b, js, EN, { reduce: true });
    const r = await p.evaluate(() => {
      const TM = (window as never as { TM: { markPhrase: Function } }).TM;
      const h = TM.markPhrase(document.getElementById("p")!, "Dubai");
      const q = h.boxes[0].getBoundingClientRect();
      return { anims: h.animations.length, w: q.width };
    });
    expect(r.anims).toBe(0);
    expect(r.w).toBeGreaterThan(20);
    await p.context().close();
  });
  it("word focus does not blur or cycle", async () => {
    const p = await openWith(b, js, EN, { reduce: true });
    const r = await p.evaluate(async () => {
      const TM = (window as never as { TM: { trueFocus: Function } }).TM;
      const h = TM.trueFocus(document.getElementById("p")!, {
        interval: 50 });
      await new Promise((x) => setTimeout(x, 250));
      return { at: h.active(), blurred: h.words.filter((w: HTMLElement) =>
        w.style.filter !== "none").length };
    });
    expect(r).toEqual({ at: 0, blurred: 0 });
    await p.context().close();
  });
});

describe("word focus", () => {
  it("blurs all but the active word and moves on", async () => {
    const p = await openWith(b, js, EN);
    const r = await p.evaluate(() => {
      const TM = (window as never as { TM: { trueFocus: Function } }).TM;
      const h = TM.trueFocus(document.getElementById("p")!,
        { auto: false });
      const sharp = () => h.words.filter((w: HTMLElement) =>
        w.style.filter === "none").length;
      const a = sharp();
      h.setActive(3);
      return { a, b: sharp(), at: h.active(), n: h.words.length };
    });
    expect(r.a).toBe(1);
    expect(r.b).toBe(1);
    expect(r.at).toBe(3);
    await p.context().close();
  });
});

const PALETTES: Record<string, Palette> = {
  "ivory and ink": { text: parseHex("#1a1a1a"), bg: parseHex("#fbf7ee"),
    mark: parseHex("#ffd23f") },
  "midnight and gold": { text: parseHex("#f3f0e8"), bg: parseHex("#0f1b33"),
    mark: parseHex("#d4a017") },
  "sand and teal": { text: parseHex("#2b2b2b"), bg: parseHex("#efe2c8"),
    mark: parseHex("#0e7c86") },
  "charcoal and coral": { text: parseHex("#ffffff"), bg: parseHex("#222428"),
    mark: parseHex("#ff6b57") },
};
const KINDS: MarkKind[] = ["highlight", "underline", "strike"];

describe("contrast of the mark at four palettes", () => {
  for (const [name, pal] of Object.entries(PALETTES)) {
    for (const kind of KINDS) {
      it(`${name}: ${kind} keeps its floor`, () => {
        const fit = legibleMark(pal, kind, 0.55);
        expect(fit.ratio).toBeGreaterThanOrEqual(FLOOR[kind]);
        expect(markContrast({ ...pal, mark: fit.mark }, kind, fit.alpha))
          .toBeCloseTo(fit.ratio, 5);
      });
    }
  }
  it("a strong fill that would hide the text is thinned", () => {
    const pal = PALETTES["charcoal and coral"]!;
    const raw = markContrast(pal, "highlight", 1);
    expect(raw).toBeLessThan(4.5);
    expect(legibleMark(pal, "highlight", 1).alpha).toBeLessThan(1);
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 3);
  });
});

describe("review: a bordered block", () => {
  const BOXED = EN.replace('margin:0"', 'margin:0;border:12px solid #ccc;'
    + 'padding:8px;box-sizing:content-box"');
  it("puts each mark box over its own text, border and all", async () => {
    const p = await openWith(b, js, BOXED, { width: 1440 });
    const r = await p.evaluate(() => {
      const el = document.getElementById("p")!;
      const TM = (window as never as { TM: { markPhrase: Function;
        findRange: Function } }).TM;
      const ph = "launch plan";
      const want = [...TM.findRange(el, ph).getClientRects()]
        .map((q: DOMRect) => ({ l: q.left, t: q.top }));
      const h = TM.markPhrase(el, ph, { animate: false, kind: "underline" });
      return { want, got: h.boxes.map((x: HTMLElement) => {
        const q = x.getBoundingClientRect(); return { l: q.left, t: q.top };
      }) as { l: number; t: number }[] };
    });
    expect(r.got.length).toBe(r.want.length);
    r.got.forEach((g: { l: number }, i: number) =>
      expect(Math.abs(g.l - r.want[i]!.l))
      .toBeLessThan(1.5));
  });
});

describe("review: word focus on an empty block", () => {
  it("does not make a NaN position", async () => {
    const p = await openWith(b, js, '<p id="e"></p>');
    const at = await p.evaluate(() => {
      const TM = (window as never as { TM: { trueFocus: Function } }).TM;
      const f = TM.trueFocus(document.getElementById("e"));
      const out = f.active(); f.revert(); return out;
    });
    expect(at).toBe(0);
  });
});
