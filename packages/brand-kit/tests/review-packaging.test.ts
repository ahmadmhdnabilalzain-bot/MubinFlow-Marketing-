// Review of the packaging flats (parity-logo-packaging): a brand whose
// minimum print size or clear space does not fit the default carton
// must still get its kit; the flats grow to hold the mark at its
// minimum, and the stated size in the file is the grown one.
import { describe, expect, it } from "vitest";
import { parseIdentity } from "../src";
import { DEFAULT_SPEC, fitSpec, sleeveFlat } from "../src/packaging";
import { packagingFiles } from "../src/packaging-pdf";
import { sidra } from "./brands";

const withMin = (printMm: number) => parseIdentity({ ...sidra,
  minSize: { ...sidra.minSize, printMm } });
const wide = parseIdentity({ ...sidra, clearSpace: { unit: 0.5,
  multiple: 3 } });

describe("packaging for a brand with a large minimum size", () => {
  for (const mm of [30, 38, 46]) {
    it(`passes every check at a ${mm} mm minimum print size`, async () => {
      const files = await packagingFiles(withMin(mm));
      const bad = files.flatMap((f) => f.checks).filter((c) => !c.ok);
      expect(bad.flatMap((c) => c.detail)).toEqual([]);
    });
  }
  it("passes every check with a wide clear space", async () => {
    const files = await packagingFiles(wide);
    expect(files.flatMap((f) => f.checks).filter((c) => !c.ok)
      .flatMap((c) => c.detail)).toEqual([]);
  });
  it("keeps the default carton when the default already fits", () => {
    expect(fitSpec(parseIdentity(sidra))).toEqual(DEFAULT_SPEC);
  });
  it("grows the carton whole, so the stated size is the real one", () => {
    const s = fitSpec(withMin(38)), f = sleeveFlat(withMin(38), s.carton);
    expect(s.carton.w).toBeGreaterThan(DEFAULT_SPEC.carton.w);
    expect(f.title).toContain(`${s.carton.w} x ${s.carton.d} x ` +
      `${s.carton.h} mm`);
  });
  it("still refuses a stated size that cannot hold the mark", async () => {
    const tiny = { carton: { w: 20, d: 15, h: 30 }, label: { w: 20, h: 12 } };
    const files = await packagingFiles(withMin(30), tiny);
    expect(files.flatMap((f) => f.checks).some((c) => !c.ok)).toBe(true);
  });
});
