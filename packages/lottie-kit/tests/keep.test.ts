import { describe, expect, it } from "vitest";
import { animation, curveOf, ellipse, fill, group, loader, move, rect, stroke,
  successTick, transform, trim } from "../src";
import type { Lottie, ShapeItem } from "../src";

type Found = Record<string, unknown> & { ty: string };

function walk(items: ShapeItem[], out: Found[] = []): Found[] {
  for (const i of items) {
    out.push(i as unknown as Found);
    if (i.ty === "gr") walk(i.it, out);
  }
  return out;
}

const all = (f: Lottie) => f.layers.flatMap((l) => walk(l.shapes));

describe("trim path is kept", () => {
  it("the loader animates start, end and offset on one trim", () => {
    const tm = all(loader()).filter((i) => i.ty === "tm");
    expect(tm).toHaveLength(1);
    for (const k of ["s", "e", "o"]) {
      expect((tm[0]![k] as { a: number }).a).toBe(1);
    }
  });

  it("the tick draws itself: trim end runs 0 to 100", () => {
    const tm = all(successTick()).find((i) => i.ty === "tm")!;
    const ks = (tm.e as { k: { t: number; s: number[] }[] }).k;
    expect(ks.map((k) => k.s[0])).toEqual([0, 100]);
    expect(ks.map((k) => k.t)).toEqual([12, 32]);
  });
});

describe("fill and stroke are kept", () => {
  it("writes colour as 0..1 floats, even-odd on request", () => {
    const f = fill("f", "#FF0000") as unknown as Found;
    expect((f.c as { k: number[] }).k).toEqual([1, 0, 0, 1]);
    expect(f.r).toBe(1);
    expect((fill("f", "#FF0000", undefined, true) as unknown as Found).r)
      .toBe(2);
  });

  it("refuses a colour that is not #RRGGBB", () => {
    expect(() => fill("f", "red")).toThrow(/#RRGGBB/);
  });

  it("keeps stroke width, cap and join", () => {
    const s = stroke("s", "#000000", { width: 8, cap: "round",
      join: "bevel" }) as unknown as Found;
    expect([s.lc, s.lj, (s.w as { k: number }).k]).toEqual([2, 3, 8]);
  });

  it("the tick has a disc fill and a tick stroke", () => {
    const kinds = all(successTick()).map((i) => i.ty);
    expect(kinds).toContain("fl");
    expect(kinds).toContain("st");
  });
});

describe("transform keys are kept", () => {
  it("every group ends in a full transform", () => {
    const g = group("g", [ellipse("e", [10, 10])]) as { it: Found[] };
    const tr = g.it.at(-1)!;
    expect(tr.ty).toBe("tr");
    for (const k of ["p", "a", "s", "r", "o", "sk", "sa"]) {
      expect(tr).toHaveProperty(k);
    }
  });

  it("an animated scale is written as moving keys", () => {
    const t = transform({ s: move([{ t: 0, v: [0, 0] },
      { t: 10, v: [100, 100] }]) });
    expect(t.s.a).toBe(1);
    expect((t.s as { k: { s: number[] }[] }).k[1]!.s).toEqual([100, 100]);
  });

  it("the tick pops its disc by scale", () => {
    const disc = all(successTick()).find(
      (i) => i.ty === "tr" && (i.s as { a: number }).a === 1);
    expect(disc).toBeDefined();
  });

  it("every layer carries a transform and shape layer fields", () => {
    for (const l of loader().layers) {
      expect(l.ty).toBe(4);
      expect(Object.keys(l.ks).sort()).toEqual(
        ["a", "o", "p", "r", "s", "sa", "sk"]);
    }
  });
});

describe("easing is kept", () => {
  it("a named curve becomes the same handles in the key", () => {
    const p = move([{ t: 0, v: 0, ease: "easeInOut" }, { t: 10, v: 1 }]);
    const k0 = (p as { k: { o: { x: number[]; y: number[] };
      i: { x: number[]; y: number[] } }[] }).k[0]!;
    expect([k0.o.x[0], k0.o.y[0], k0.i.x[0], k0.i.y[0]])
      .toEqual([0.42, 0, 0.58, 1]);
  });

  it("an overshoot curve keeps its y above 1", () => {
    const p = move([{ t: 0, v: 0, ease: "easeOutBack" }, { t: 5, v: 9 }]);
    expect((p as { k: { o: { y: number[] } }[] }).k[0]!.o.y[0]).toBe(1.56);
  });

  it("a custom curve passes through", () => {
    const p = move([{ t: 0, v: 0, ease: [0.1, 0.2, 0.3, 0.4] },
      { t: 5, v: 9 }]);
    const k = (p as { k: { o: { x: number[] }; i: { y: number[] } }[] }).k;
    expect([k[0]!.o.x[0], k[0]!.i.y[0]]).toEqual([0.1, 0.4]);
  });

  it("a hold key has no easing and the last key has none either", () => {
    const p = move([{ t: 0, v: 1, hold: true }, { t: 5, v: 2 }]);
    const k = (p as { k: Record<string, unknown>[] }).k;
    expect(k[0]).toMatchObject({ h: 1 });
    expect(k[0]).not.toHaveProperty("o");
    expect(k[1]).not.toHaveProperty("o");
  });

  it("refuses an x outside 0 to 1 and one step alone", () => {
    expect(() => curveOf([2, 0, 0.5, 1])).toThrow(/0 to 1/);
    expect(() => move([{ t: 0, v: 1 }])).toThrow(/two steps/);
    expect(() => move([{ t: 4, v: 1 }, { t: 4, v: 2 }])).toThrow(/rise/);
  });

  it("rect and trim defaults are written in full", () => {
    expect(rect("r", [4, 4])).toMatchObject({ ty: "rc" });
    expect(trim("t", {})).toMatchObject({ ty: "tm", m: 1 });
  });
});

describe("input that is not a number is refused in words", () => {
  it("a curve needs four finite numbers", () => {
    expect(() => curveOf([0.1, Number.NaN, 0.5, 1])).toThrow(/four/);
    expect(() => curveOf([0.1, 0.2, 0.5] as never)).toThrow(/four/);
  });
  it("a step on a frame that is not a number is refused", () => {
    expect(() => move([{ t: 0, v: 1 }, { t: Number.NaN, v: 2 }]))
      .toThrow(/frame/);
  });
  it("a canvas needs a finite size and frame rate", () => {
    const c = { name: "x", width: 10, height: 10, fps: 30, frames: 10 };
    const l = [{ name: "l", shapes: [] }];
    expect(() => animation({ ...c, fps: Number.NaN }, l)).toThrow();
    expect(() => animation({ ...c, frames: Number.NaN }, l)).toThrow();
    expect(() => animation({ ...c, width: 0 }, l)).toThrow(/size/);
    expect(() => animation({ ...c, height: Infinity }, l)).toThrow(/size/);
  });
});
