import { describe, expect, it } from "vitest";
import { EARLY, FrameMeter, nextStep, WARM } from "../src/scenes/form";

const full = (budget: number, ms: number, window = 5): FrameMeter => {
  const m = new FrameMeter(budget, window, 0);
  for (let i = 0; i < window; i++) m.record(ms);
  return m;
};

describe("step-down rule", () => {
  it("drops the pixel ratio when over budget at dpr 2", () => {
    expect(nextStep(2, full(6, 12).over())).toEqual({ dpr: 1 });
  });
  it("never goes below a pixel ratio of 1", () => {
    expect(nextStep(1.5, true)).toEqual({ dpr: 1 });
  });
  it("goes static at dpr 1 when still over budget", () => {
    expect(nextStep(1, full(6, 12).over())).toBe("static");
  });
  it("does nothing under budget", () => {
    expect(nextStep(2, full(6, 2).over())).toBeNull();
    expect(nextStep(1, full(6, 2).over())).toBeNull();
  });
  it("waits for a full window before acting", () => {
    const m = new FrameMeter(6, 5, 0);
    m.record(50);
    expect(nextStep(2, m.over())).toBeNull();
  });
  it("starts a fresh window after reset", () => {
    const m = full(6, 12);
    m.reset();
    expect(nextStep(1, m.over())).toBeNull();
  });
  it("steps down within WARM + EARLY frames of sustained overload", () => {
    const m = new FrameMeter(6);
    for (let i = 0; i < WARM + EARLY - 1; i++) {
      m.record(40);
      expect(m.over()).toBe(false);
    }
    m.record(40);
    expect(nextStep(2, m.over())).toEqual({ dpr: 1 });
  });
  it("never steps down for a slow first frame", () => {
    const m = new FrameMeter(6);
    m.record(200);
    for (let i = 0; i < 40; i++) {
      m.record(3);
      expect(m.over()).toBe(false);
    }
  });
  it("ignores a single spike inside the window", () => {
    const m = new FrameMeter(6);
    for (let i = 0; i < WARM + 5; i++) m.record(3);
    m.record(200);
    expect(m.over()).toBe(false);
    m.record(3);
    m.record(3);
    expect(m.over()).toBe(false);
  });
  it("leaves a mild overrun to the full window", () => {
    const m = new FrameMeter(6, 30, 0);
    for (let i = 0; i < 29; i++) m.record(12);
    expect(m.over()).toBe(false);
    m.record(12);
    expect(m.over()).toBe(true);
  });
});
