import { describe, expect, it } from "vitest";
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
  it("names every control in English and Arabic", () => {
    for (const c of FINISH_CONTROLS) {
      expect(c.en.length).toBeGreaterThan(0);
      expect(c.ar).toMatch(/[\u0600-\u06ff]/);
    }
  });
  it("offers no look and no pack (4tj)", () => {
    expect(Object.keys(editor).join(" ")).not.toMatch(/pack|look|zip/i);
    expect(FINISH_CONTROLS.map((c) => c.key).join(" "))
      .not.toMatch(/pack|look|preset/i);
  });
});
