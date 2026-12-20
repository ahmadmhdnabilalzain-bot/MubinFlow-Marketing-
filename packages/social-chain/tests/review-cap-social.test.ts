// Review of cm-ss-variants (cap-social): faults pinned by tests that
// failed before the fix.
import { describe, expect, it } from "vitest";
import { MARKETING_LIMITS } from "@payroll/marketing-social-templates";
import { variantsOf, VARIANT_CAP, type VariantBrief } from "../src/variants";

const brand = { name: "Majlis Tea House", handle: "@majlis.tea",
  colours: { ground: "#F6EBDD", ink: "#3A2417", accent: "#B4572B",
    accentInk: "#FFF6EA" } };
const brief = (o: Partial<VariantBrief> = {}): VariantBrief => ({
  kind: "post", shape: "4:5", lang: "en", brand, business: "Majlis",
  slides: [{ headline: "x" }],
  axes: { hooks: ["One", "Two", "Three"], ctas: ["Book", "Visit"],
    pictures: [null, "/a/tea.jpg"], families: ["hearth", "leaf"] }, ...o });

describe("the cap is always a whole number from 1 to 24", () => {
  it("a cap of NaN does not lift the cap", () => {
    const hooks = ["One", "Two", "Three", "Four", "Five"];
    const b = brief({ cap: Number.NaN });
    const n = variantsOf({ ...b, axes: { ...b.axes, hooks } })
      .variants.length;
    expect(n).toBeLessThanOrEqual(VARIANT_CAP);
  });
  it("a cap of 2.7 gives 2 variants", () => {
    expect(variantsOf(brief({ cap: 2.7 })).variants).toHaveLength(2);
  });
});

describe("big axes cost no more than the cap", () => {
  it("40 x 40 x 40 x 20 slots (1.3 million) answer at once", () => {
    const many = (n: number, f: (i: number) => string) =>
      Array.from({ length: n }, (_, i) => f(i));
    const t0 = Date.now();
    const v = variantsOf(brief({ axes: {
      hooks: many(40, (i) => `Hook ${i}`), ctas: many(40, (i) => `Cta ${i}`),
      pictures: many(40, (i) => `/p/${i}.jpg`),
      families: many(20, (i) => `fam${i}`) } }));
    expect(v.variants).toHaveLength(VARIANT_CAP);
    expect(Date.now() - t0).toBeLessThan(500);
  });
});

describe("a hook is measured as a reader sees it", () => {
  it("run marks do not count against the headline limit", () => {
    const hook = `**${"a".repeat(MARKETING_LIMITS.headline - 1)}**`;
    const r = variantsOf(brief({ axes: { hooks: [hook], ctas: ["Book"],
      pictures: [null], families: ["hearth"] } }));
    expect(r.dropped).toEqual([]);
    expect(r.variants).toHaveLength(1);
  });
});
