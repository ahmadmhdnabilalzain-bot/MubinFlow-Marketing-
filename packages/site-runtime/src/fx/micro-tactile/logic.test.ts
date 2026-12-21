import { describe, expect, it } from "vitest";
import { createHold, holdKey } from "./hold";
import { SLIDE_SNAP, slideFromPointer, slideKey, slideRelease } from "./slide";
import { PRESSED, squishCurve, squishScale } from "./squish";
import {
  formatDigits, parseDigits, scrubDrag, scrubKey, type Range,
} from "./scrub";
import { planConfetti, stepParticle } from "./confetti";
import { COPY } from "./copy";
import { clientLine } from "../../../../../org/client-arabic/lines";

describe("hold by keyboard", () => {
  it("Enter held for the time confirms, once", () => {
    const m = createHold(1500);
    expect(holdKey("keydown", "Enter")).toBe("press");
    m.press(0);
    expect(holdKey("keydown", "Enter", true)).toBe("none");
    expect(m.tick(700).finished).toBe(false);
    expect(m.tick(1500)).toEqual({ progress: 1, finished: true });
    expect(m.tick(1600).finished).toBe(false);
    expect(m.done).toBe(true);
  });
  it("letting go early cancels and the fill empties", () => {
    const m = createHold(1500);
    m.press(0); m.tick(600);
    expect(holdKey("keyup", "Enter")).toBe("release");
    expect(m.release()).toBe(true);
    expect(m.tick(2000)).toEqual({ progress: 0, finished: false });
    expect(m.release()).toBe(false);
  });
  it("Space holds too, other keys do nothing", () => {
    expect(holdKey("keydown", " ")).toBe("press");
    expect(holdKey("keydown", "a")).toBe("none");
  });
});

describe("slide by arrow keys", () => {
  it("steps by ten, stops at both ends, Home and End jump", () => {
    expect(slideKey(0, "ArrowRight")).toBe(10);
    expect(slideKey(95, "ArrowRight")).toBe(100);
    expect(slideKey(0, "ArrowLeft")).toBe(0);
    expect(slideKey(40, "End")).toBe(100);
    expect(slideKey(40, "Home")).toBe(0);
    expect(slideKey(40, "a")).toBe(40);
  });
  it("ten presses reach the end", () => {
    let v = 0;
    for (let i = 0; i < 10; i++) v = slideKey(v, "ArrowRight");
    expect(v).toBe(100);
  });
  it("right-to-left reverses the arrows and the pointer", () => {
    expect(slideKey(0, "ArrowLeft", true)).toBe(10);
    expect(slideKey(50, "ArrowRight", true)).toBe(40);
    expect(slideFromPointer(20, 0, 300, 40, false)).toBeCloseTo(0, 5);
    expect(slideFromPointer(280, 0, 300, 40, true)).toBeCloseTo(0, 5);
    expect(slideFromPointer(150, 0, 300, 40, true)).toBeCloseTo(50, 5);
  });
  it("a release short of the snap goes back, past it confirms", () => {
    expect(slideRelease(SLIDE_SNAP - 1)).toBe(0);
    expect(slideRelease(SLIDE_SNAP)).toBe(100);
  });
});

describe("squish", () => {
  it("starts squashed, overshoots, settles at one", () => {
    expect(squishCurve(0)).toBe(PRESSED);
    const samples = Array.from({ length: 60 }, (_, i) => squishCurve(i / 60));
    expect(Math.max(...samples)).toBeGreaterThan(1);
    expect(squishCurve(2)).toBeCloseTo(1, 3);
  });
  it("draws flat under reduced motion", () => {
    expect(squishScale(0, true)).toEqual([1, 1]);
    expect(squishScale(0, false)[1]).toBe(PRESSED);
  });
});

const r: Range = { min: 0, max: 100000, step: 50 };
describe("scrub numbers", () => {
  it("shows Arabic-Indic digits when asked, Western otherwise", () => {
    expect(formatDigits(1250, "ar", true)).toBe("١٬٢٥٠");
    expect(formatDigits(1250, "ar", false)).toBe("1,250");
    expect(formatDigits(1250, "en")).toBe("1,250");
  });
  it("reads either script back to the same number", () => {
    expect(parseDigits("١٬٢٥٠")).toBe(1250);
    expect(parseDigits("۱۲۵۰")).toBe(1250);
    expect(parseDigits("1,250")).toBe(1250);
    expect(parseDigits("٣٫٥")).toBe(3.5);
    expect(parseDigits("abc")).toBeNull();
    expect(parseDigits("")).toBeNull();
  });
  it("arrow keys step, Page keys step by ten, ends clamp", () => {
    expect(scrubKey(1000, "ArrowUp", r)).toBe(1050);
    expect(scrubKey(1000, "PageDown", r)).toBe(500);
    expect(scrubKey(20, "ArrowDown", r)).toBe(0);
    expect(scrubKey(0, "End", r)).toBe(100000);
    expect(scrubKey(1, "x", r)).toBeNull();
  });
  it("a drag moves whole steps", () => {
    expect(scrubDrag(1000, 40, 4, r)).toBe(1500);
    expect(scrubDrag(1000, -4000, 4, r)).toBe(0);
  });
});

describe("confetti", () => {
  it("draws nothing under reduced motion", () => {
    expect(planConfetti(90, 7, true)).toEqual([]);
    expect(planConfetti(90, 7, false)).toHaveLength(90);
  });
  it("is the same burst for the same seed, and is capped", () => {
    expect(planConfetti(10, 3, false)).toEqual(planConfetti(10, 3, false));
    expect(planConfetti(10, 3, false)).not.toEqual(planConfetti(10, 4, false));
    expect(planConfetti(9999, 3, false)).toHaveLength(300);
  });
  it("falls under gravity, rises first", () => {
    const [p] = planConfetti(1, 5, false);
    const a = stepParticle(p!, 0.016);
    expect(a.vy).toBeLessThan(0);
    let q = p!;
    for (let i = 0; i < 200; i++) q = stepParticle(q, 0.016);
    expect(q.vy).toBeGreaterThan(0);
  });
});

describe("copy", () => {
  it("has the same keys in English and Arabic, and no empty text", () => {
    expect(Object.keys(COPY.ar)).toEqual(Object.keys(COPY.en));
    for (const l of ["en", "ar"] as const)
      for (const [k, v] of Object.entries(COPY[l]))
        expect(typeof v === "function" ? v(2) : v, `${l}.${k}`).not.toBe("");
    // The digits follow the gate: Arabic-Indic once gated, Latin until.
    expect(COPY.ar.holdHint(2)).toContain(clientLine("fx-tactile.digits")
      .ar[2]);
    expect(COPY.en.holdHint(2)).toContain("2");
  });
});
