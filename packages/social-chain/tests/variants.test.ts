// One brief into many variants (cap map T19): stable ids, the cap,
// labels that read back, every plan accepted by the template planner.
import { describe, expect, it } from "vitest";
import { marketingSlidesOf } from "@payroll/marketing-social-templates";
import { labelRows, variantsOf, VARIANT_CAP, type VariantBrief }
  from "../src/variants";

const brand = { name: "Majlis Tea House", handle: "@majlis.tea",
  colours: { ground: "#F6EBDD", ink: "#3A2417", accent: "#B4572B",
    accentInk: "#FFF6EA" } };

const brief = (o: Partial<VariantBrief> = {}): VariantBrief => ({
  kind: "post", shape: "4:5", lang: "en", brand, business: "Majlis",
  slides: [{ headline: "x", kicker: "Now open in Al Barsha",
    body: "Brass pots, fresh mint and dates." }],
  axes: { hooks: ["Afternoon tea, the slow way", "One glass is enough",
    "Mint, dates and time"], ctas: ["Book a table", "Visit us"],
  pictures: [null, "/a/tea.jpg"], families: ["hearth", "leaf"] },
  ...o });

describe("variantsOf", () => {
  it("gives the same ids for the same brief, in the same order", () => {
    const a = variantsOf(brief()).variants.map((v) => v.id);
    const b = variantsOf(brief()).variants.map((v) => v.id);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(a.length);
    expect(a.length).toBe(24);
  });

  it("does not move an id when the axes are reordered", () => {
    const one = brief();
    const two = brief({ axes: { ...one.axes,
      hooks: [...one.axes.hooks].reverse() } });
    const ids = (x: VariantBrief) => variantsOf(x).variants
      .map((v) => v.id).sort();
    expect(ids(one)).toEqual(ids(two));
  });

  it("holds the cap, never over 24, and honours a lower one", () => {
    const big = brief({ cap: 500, axes: { hooks: Array.from(
      { length: 6 }, (_, i) => `Hook ${i}`), ctas: ["A", "B", "C"],
    pictures: [null, "/a.jpg", "/b.jpg"], families: ["hearth", "leaf"] } });
    expect(variantsOf(big).variants.length).toBe(VARIANT_CAP);
    expect(variantsOf(brief({ cap: 5 })).variants.length).toBe(5);
    expect(variantsOf(brief({ cap: 0 })).variants.length).toBe(1);
  });

  it("shows every value of every axis within the cap", () => {
    const v = variantsOf(brief({ cap: 6 })).variants;
    const seen = (k: "hook" | "cta" | "picture" | "family") =>
      new Set(v.map((x) => x.labels[k]));
    expect(seen("hook").size).toBe(3);
    expect(seen("cta").size).toBe(2);
    expect(seen("picture").size).toBe(2);
    expect(seen("family").size).toBe(2);
  });

  it("reads the labels back from the plan it made", () => {
    for (const v of variantsOf(brief()).variants) {
      const s = v.plan.slides[0]!;
      expect(s.copy.headline).toBe(v.labels.hook);
      expect(s.copy.cta).toBe(v.labels.cta);
      expect(v.plan.family).toBe(v.labels.family);
      expect(v.labels.picture).toBe(s.photo
        ? s.photo.split("/").pop() : "brand art");
    }
    const rows = labelRows(variantsOf(brief()).variants);
    expect(rows[0]!.split(" | ").length).toBe(5);
  });

  it("drops a repeat, however it is spaced or cased", () => {
    const b = brief({ axes: { ...brief().axes,
      hooks: ["One glass", "one  glass ", "ONE GLASS", "Two glasses"],
      pictures: [null, null], families: ["hearth", "hearth"] } });
    const { variants } = variantsOf(b);
    expect(variants.length).toBe(2 * 2);
    expect(new Set(variants.map((v) => v.id)).size).toBe(4);
  });

  it("names a line that does not fit and leaves it out", () => {
    const long = "w".repeat(71);
    const r = variantsOf(brief({ axes: { ...brief().axes,
      hooks: [long, "Short one"], ctas: ["", "Visit us"] } }));
    expect(r.dropped.map((d) => d.axis).sort()).toEqual(["cta", "hook"]);
    expect(r.variants.every((v) => v.labels.hook === "Short one"))
      .toBe(true);
  });

  it("refuses an empty axis", () => {
    expect(() => variantsOf(brief({ axes: { ...brief().axes,
      families: [] } }))).toThrow(/family/);
  });

  it("makes plans the template planner accepts, for every kind", () => {
    const kinds: VariantBrief[] = [brief(),
      brief({ kind: "carousel", slides: [{ headline: "a" },
        { headline: "b" }, { headline: "c" }] }),
      brief({ kind: "story", shape: "9:16", slides: [{ headline: "a" },
        { headline: "b" }, { headline: "c" }] })];
    for (const k of kinds) {
      const r = variantsOf(k);
      expect(r.variants.length).toBeGreaterThan(0);
      for (const v of r.variants) {
        const inputs = marketingSlidesOf(v.plan);
        expect(inputs.length).toBe(k.slides.length);
        expect(inputs[0]!.copy.headline).toBe(v.labels.hook);
        expect(inputs.at(-1)!.copy.cta).toBe(v.labels.cta);
      }
    }
  });

  it("shows a client no run mark in labels, rows or the count", () => {
    const r = variantsOf(brief({ axes: { ...brief().axes,
      hooks: ["One **glass** is ==enough=="] } }));
    const rows = labelRows(r.variants).join("\n");
    expect(rows).not.toMatch(/[*=]/);
    expect(r.variants[0]!.labels.hook).toBe("One glass is enough");
    expect(r.variants[0]!.plan.slides[0]!.copy.headline)
      .toBe("One **glass** is ==enough==");
    // the marks do not count against the 70-character limit
    const pad = "a".repeat(66);
    const ok = variantsOf(brief({ axes: { ...brief().axes,
      hooks: [`**${pad}**`] } }));
    expect(ok.dropped).toEqual([]);
  });
});
