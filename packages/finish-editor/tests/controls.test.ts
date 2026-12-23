import { describe, expect, it, vi } from "vitest";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import * as editor from "../src/index";
import {
  FINISH_CONTROLS, finishAdjust, finishValues,
} from "../src/controls";
import { fixture } from "./kit";

describe("the finishing controls", () => {
  it("starts at no change", () => {
    const src = fixture(40, 20);
    const out = finishAdjust(src, finishValues());
    expect(Array.from(out.data)).toEqual(Array.from(src.data));
  });
  it("clamps wild or missing values to the ranges", () => {
    const v = finishValues({ exposure: 9, contrast: "x", warmth: -9 });
    expect(v).toMatchObject({ exposure: 1, contrast: 0, warmth: -1 });
  });
  it("each control changes the picture", () => {
    const src = fixture(40, 20);
    for (const c of FINISH_CONTROLS) {
      const out = finishAdjust(src, finishValues({ [c.key]: 0.6 }));
      expect(Array.from(out.data), c.key)
        .not.toEqual(Array.from(src.data));
    }
  });
  it("names every control in English and Arabic once gated", () => {
    // 4me: the Arabic shows only when its group has a passing record;
    // until then the Arabic place holds the English.
    const shown = clientGroupShown("finish-controls.exposure");
    for (const c of FINISH_CONTROLS) {
      expect(c.en.length).toBeGreaterThan(0);
      if (shown) expect(c.ar).toMatch(/[\u0600-\u06ff]/);
      else expect(c.ar).toBe(c.en);
    }
  });
  it("shows the English in the Arabic place before the gate passes",
    async () => {
      vi.resetModules();
      vi.doMock("../../../org/client-arabic/gated.json", () => ({
        default: { gated: [] } }));
      const m = await import("../src/controls");
      for (const c of m.FINISH_CONTROLS) expect(c.ar).toBe(c.en);
      vi.doUnmock("../../../org/client-arabic/gated.json");
    });
  it("offers no look and no pack (4tj)", () => {
    expect(Object.keys(editor).join(" ")).not.toMatch(/pack|look|zip/i);
    expect(FINISH_CONTROLS.map((c) => c.key).join(" "))
      .not.toMatch(/pack|look|preset/i);
  });
});
