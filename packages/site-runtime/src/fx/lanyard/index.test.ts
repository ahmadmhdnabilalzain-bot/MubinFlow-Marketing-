import { describe, expect, it } from "vitest";
import type { Env } from "../../capabilities";
import { planLanyard } from "./index";
import { isThrow, keyPush } from "./wire";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };
const T = { name: "Omar", role: "Chef", org: "Al Ain Kitchen" };

describe("planLanyard", () => {
  it("runs live on a desktop with WebAssembly", () => {
    const p = planLanyard(DESK, { text: T }, true);
    expect(p.form).toBe("live");
    expect(p.rig.links).toBe(6);
  });
  it("gives a phone a shorter chain", () => {
    const p = planLanyard({ ...DESK, coarsePointer: true, width: 390 },
      { text: T }, true);
    expect(p.form).toBe("live");
    expect(p.rig.links).toBe(4);
  });
  it.each([
    ["reduced motion", { reducedMotion: true }],
    ["data saver", { saveData: true }],
    ["low memory", { lowMemory: true }],
  ])("keeps the still image for %s", (reason, over) => {
    const p = planLanyard({ ...DESK, ...over }, { text: T }, true);
    expect(p).toMatchObject({ form: "still", reason });
  });
  it("keeps the still image when WebAssembly is missing", () => {
    expect(planLanyard(DESK, { text: T }, false).form).toBe("still");
  });
});

describe("keyboard and throw", () => {
  it("arrows and Enter push the badge, other keys do nothing", () => {
    expect(keyPush("ArrowLeft")).toBeLessThan(0);
    expect(keyPush("ArrowRight")).toBeGreaterThan(0);
    expect(keyPush("Enter")).toBeGreaterThan(0);
    expect(keyPush(" ")).toBeGreaterThan(0);
    expect(keyPush("a")).toBe(0);
  });
  it("a release after a pause is a drop, not a throw", () => {
    expect(isThrow(1000, 960)).toBe(true);
    expect(isThrow(1000, 800)).toBe(false);
  });
});
