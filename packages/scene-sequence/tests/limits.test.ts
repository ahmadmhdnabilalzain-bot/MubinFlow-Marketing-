import { describe, expect, it } from "vitest";
import { checkSpec, LIMITS, planSequence } from "../src/index";
import type { SequenceSpec } from "../src/index";

const base = (o: Partial<SequenceSpec> = {}): SequenceSpec => ({
  shots: [{ look: "look-0", seconds: 4 },
    { look: "look-1", seconds: 4, into: { kind: "fade", seconds: 1 } },
    { look: "look-2", seconds: 4, into: { kind: "wipeleft", seconds: 1 } }],
  width: 1920, fps: 24, format: "mp4", ...o });

const refusal = (s: SequenceSpec) => {
  const r = checkSpec(s);
  expect(r.ok).toBe(false);
  return r.ok ? [] : r.reasons.join(" | ");
};

describe("a valid sequence", () => {
  it("plans 3 shots of 4 s with two 1 s overlaps as 10 s", () => {
    const r = checkSpec(base());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.plan.totalFrames).toBe(240);
    expect(r.plan.seconds).toBe(10);
    expect([r.plan.width, r.plan.height]).toEqual([1920, 1080]);
    expect(r.plan.shots.map((s) => s.startFrame)).toEqual([0, 72, 144]);
  });

  it("accepts the widest frame, 3840 wide, at 24 fps", () => {
    const r = checkSpec(base({ width: 3840 }));
    expect(r.ok).toBe(true);
    if (r.ok) expect([r.plan.width, r.plan.height]).toEqual([3840, 2160]);
  });

  it("accepts 3840x2160 at 60 fps for the longest sequence, 10 s", () => {
    const r = checkSpec(base({ fps: 60, width: 3840, shots: [
      { look: "look-0", seconds: 5 },
      { look: "look-1", seconds: 5 }] }));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.plan.width, r.plan.height]).toEqual([3840, 2160]);
    expect(r.plan.seconds).toBe(10);
    expect(r.plan.totalFrames).toBe(600);
  });

  it("accepts a 60 fps option at 1920 wide", () => {
    const r = checkSpec(base({ fps: 60, width: 1920 }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.plan.totalFrames).toBe(600);
  });

  it("rounds a phone-shaped aspect to even sizes", () => {
    const r = planSequence(base({ width: 1080, aspect: [9, 16] }));
    expect([r.width, r.height]).toEqual([1080, 1920]);
  });
});

describe("limits refuse with a reason", () => {
  it("width above 3840", () => {
    expect(refusal(base({ width: 3842 }))).toMatch(/width 3842.*3840/);
  });
  it("width below the floor", () => {
    expect(refusal(base({ width: 200 }))).toMatch(/width 200/);
  });
  it("a frame rate not on the list", () => {
    expect(refusal(base({ fps: 90 }))).toMatch(/fps 90.*60/);
    expect(refusal(base({ fps: 120 }))).toMatch(/fps 120 is not offered/);
  });
  it("a ceiling stays above 4K at 60 fps: a square 3840 is refused", () => {
    expect(refusal(base({ width: 3840, fps: 60, aspect: [1, 1] })))
      .toMatch(/3840x3840 at 60 fps is over the pixel budget.*500/);
  });
  it("4K at 60 fps over the frame limit is refused for its frames", () => {
    const long = base({ width: 3840, fps: 60, shots: [
      { look: "look-0", seconds: 15 }, { look: "look-1", seconds: 15 },
      { look: "look-2", seconds: 15 }, { look: "look-3", seconds: 15 },
      { look: "look-4", seconds: 15 }] });
    expect(refusal(long)).toMatch(/3600 frame limit/);
  });
  it("no shots", () => {
    expect(refusal(base({ shots: [] }))).toMatch(/at least one shot/);
  });
  it("more than the shot cap", () => {
    const shots = Array.from({ length: LIMITS.maxShots + 1 }, (_, i) =>
      ({ look: `look-${i}`, seconds: 2 }));
    expect(refusal(base({ shots }))).toMatch(/shots/);
  });
  it("a shot over 15 s", () => {
    const s = base();
    s.shots[0]!.seconds = 16;
    expect(refusal(s)).toMatch(/shot 1.*16/);
  });
  it("a total over the frame budget", () => {
    const shots = Array.from({ length: 5 }, (_, i) =>
      ({ look: `look-${i}`, seconds: 15 }));
    expect(refusal(base({ shots, fps: 60, width: 1280 })))
      .toMatch(/frames/);
  });
  it("a transition on the first shot", () => {
    const s = base();
    s.shots[0]!.into = { kind: "fade", seconds: 1 };
    expect(refusal(s)).toMatch(/first shot/);
  });
  it("a transition that eats its neighbours", () => {
    const s = base();
    s.shots[1]!.into = { kind: "fade", seconds: 3 };
    s.shots[2]!.into = { kind: "fade", seconds: 3 };
    expect(refusal(s)).toMatch(/shot 2.*overlap/);
  });
  it("an unknown transition", () => {
    const s = base();
    s.shots[1]!.into = { kind: "spin" as never, seconds: 1 };
    expect(refusal(s)).toMatch(/transition "spin"/);
  });
  it("an unknown look, when the caller names the known ones", () => {
    const r = checkSpec(base(), { hasLook: (id) => id !== "look-1" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasons.join()).toMatch(/no such look: look-1/);
  });
  it("a crf outside 12 to 40", () => {
    expect(refusal(base({ crf: 5 }))).toMatch(/crf 5/);
  });
  it("a format that is neither mp4 nor webm", () => {
    expect(refusal(base({ format: "gif" as never }))).toMatch(/format/);
  });
  it("lists every reason, not only the first", () => {
    const r = checkSpec(base({ width: 9000, fps: 7 }));
    expect(r.ok ? 0 : r.reasons.length).toBeGreaterThanOrEqual(2);
  });
});
