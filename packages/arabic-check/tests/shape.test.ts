import { describe, expect, it } from "vitest";
import { ensureFont } from "@payroll/marketing-vector-kit";
import { textFindings } from "../src/check";
import { makeShaper, shapeText } from "../src/shape";
import { SANS, fontReady, kufi, skipWhy } from "./helpers";

describe.skipIf(!fontReady)("shaping", () => {
  it("passes clean Arabic: joined forms, no .notdef", () => {
    const f = textFindings("مرحبا بكم في مبين فلو", "western", kufi());
    expect(f).toEqual([]);
  });

  it("uses contextual forms: a joined letter is not its isolated glyph",
    () => {
      const s = kufi();
      const joined = shapeText(s, "مبين").map((g) => g.gid);
      const alone = shapeText(s, "م")[0]?.gid;
      expect(joined).not.toContain(alone);
    });

  it("flags a missing glyph with its place", () => {
    const f = textFindings("مرحبا 你好 بكم", "western", kufi());
    const miss = f.filter((x) => x.kind === "notdef");
    expect(miss.length).toBeGreaterThan(0);
    expect(miss[0]?.where.span).toBe("你");
    expect(miss[0]?.where.index).toBe(6);
  });

  it("flags every Arabic letter in a font that has none", async () => {
    const latin = makeShaper(new Uint8Array(await ensureFont(SANS)), SANS);
    const f = textFindings("مبين", "western", latin);
    expect(f.filter((x) => x.kind === "notdef")).toHaveLength(4);
  });

  it("flags a zero-width non-joiner that cuts a join", () => {
    const f = textFindings("مرحبا مب‌ين", "western", kufi());
    const k = f.filter((x) => x.kind === "join-broken");
    expect(k).toHaveLength(1);
    expect(k[0]?.where.index).toBe(8);
  });

  it("leaves a non-joiner after a letter that never joins", () => {
    const f = textFindings("دا‌ر", "western", kufi());
    expect(f.filter((x) => x.kind === "join-broken")).toEqual([]);
  });
});

describe.skipIf(fontReady)("shaping (skipped)", () => {
  it.skip(skipWhy, () => {});
});
