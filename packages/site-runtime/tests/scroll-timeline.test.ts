import { describe, expect, it } from "vitest";
import {
  chooseMode, keyframesCss, pairs, rangeCss, spanT, storyLength,
} from "../src/scroll-timeline";

describe("mode choice", () => {
  it("is still for reduced motion, whatever the browser has", () => {
    expect(chooseMode(true, { native: true })).toBe("still");
    expect(chooseMode(true, { native: false, force: "native" }))
      .toBe("still");
  });
  it("uses native timelines when present, Motion when not", () => {
    expect(chooseMode(false, { native: true })).toBe("native");
    expect(chooseMode(false, { native: false })).toBe("motion");
  });
  it("can be forced, so each rung can be tested", () => {
    expect(chooseMode(false, { native: true, force: "motion" }))
      .toBe("motion");
  });
});

describe("css text", () => {
  it("writes keyframes with dashed property names", () => {
    expect(keyframesCss("k", { opacity: 0, insetInlineStart: "4px" },
      { opacity: 1 })).toBe(
      "@keyframes k{from{opacity:0;inset-inline-start:4px}to{opacity:1}}");
  });
  it("keeps custom properties as written", () => {
    expect(keyframesCss("k", { "--pin": 0 }, { "--pin": 1 }))
      .toContain("--pin:0");
  });
  it("writes a range from a span, clamped and ordered", () => {
    expect(rangeCss("cover", [0.1, 0.55])).toBe("cover 10% cover 55%");
    expect(rangeCss("contain", [-1, 2])).toBe("contain 0% contain 100%");
    expect(rangeCss("cover", [0.6, 0.2])).toBe("cover 60% cover 60%");
  });
});

describe("span maths", () => {
  it("is 0 before, 1 after, linear between", () => {
    expect(spanT(0.1, [0.2, 0.6])).toBe(0);
    expect(spanT(0.4, [0.2, 0.6])).toBeCloseTo(0.5);
    expect(spanT(0.9, [0.2, 0.6])).toBe(1);
  });
  it("treats an empty span as a step", () => {
    expect(spanT(0.2, [0.5, 0.5])).toBe(0);
    expect(spanT(0.5, [0.5, 0.5])).toBe(1);
  });
  it("pairs from and to, falling back to the end value", () => {
    expect(pairs({ opacity: 0 }, { opacity: 1, scale: 1 })).toEqual({
      opacity: [0, 1], scale: [1, 1] });
  });
});

describe("story length", () => {
  it("shortens on a phone and collapses when still", () => {
    expect(storyLength("native", false, 5)).toBe(5);
    expect(storyLength("motion", true, 5)).toBe(1.6);
    expect(storyLength("still", false, 5)).toBe(1);
  });
});
