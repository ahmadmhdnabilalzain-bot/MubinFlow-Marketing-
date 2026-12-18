import { describe, expect, it } from "vitest";
import {
  addDraft, emptyContinuity, lockAsset, planFilm, splitTakes, takeLimits,
  type ContinuitySheet, type Registry, type ShotIn,
} from "../src";
import type { FilmGuard } from "../src/film-chain-guard";

const dims = ["angle", "shot-size", "scene-light", "two-shot"] as const;
const tries = Array.from({ length: 10 }, (_, i) => ({
  dimension: dims[i % 4]!, file: `t${i}.png`, matches: true }));

function sheet(): ContinuitySheet {
  const c = emptyContinuity();
  c.characters.push({ id: "noor", name: "Noor", references: ["n.png"] });
  return c;
}
function locked(): Registry {
  const a = addDraft([], "noor", "character", "Noor");
  if (!a.ok) throw new Error(a.message);
  const l = lockAsset(a.registry, "noor", { kind: "tries", tries,
    at: "2026-12-10T10:00:00Z" });
  if (!l.ok) throw new Error(l.message);
  return l.registry;
}
const TEXT = "She lifts the jar, dolly in 1 metre over 4 seconds, and "
  + "stops with the jar held at chest height.";
const shot = (id: string, over: Partial<ShotIn> = {}): ShotIn =>
  ({ id, prompt: TEXT, seconds: 6, characters: ["noor"], ...over });

function guard(over: Partial<FilmGuard> = {}): FilmGuard {
  return { registry: locked(),
    request: (s) => ({ model: "muse_video_2_0", mode: "generate",
      fields: { duration: s.seconds, ratio: "16:9" } }),
    need: (s) => ({ shot: s.id, needs: ["text-to-video"],
      seconds: s.seconds, ratio: "16:9" }),
    estimate: () => 10, ...over };
}

describe("film checks before spend", () => {
  it("passes a clean film and keeps the chosen models", () => {
    const p = planFilm(sheet(), [shot("a")], guard());
    expect(p.ok).toBe(true);
    if (p.ok) expect(p.checks?.models.a).toBe("muse_video_2_0");
  });
  it("plans as before with no guard", () => {
    const p = planFilm(sheet(), [shot("a")]);
    expect(p.ok && p.checks === undefined).toBe(true);
  });
  it("refuses an unlocked asset first and names the shot", () => {
    const g = guard({ registry: [] });
    const p = planFilm(sheet(), [shot("a")], g);
    expect(!p.ok && p.message).toContain('shot "a"');
  });
  it("refuses a rule break and names the shot", () => {
    const g = guard({ request: () => ({ model: "muse_video_2_0",
      mode: "generate", fields: { duration: 99 } }) });
    const p = planFilm(sheet(), [shot("a"), shot("b")], g);
    expect(!p.ok && p.message).toMatch(/shot "a".*duration/);
  });
  it("keeps lint warnings without blocking", () => {
    const p = planFilm(sheet(), [shot("a", { prompt: "she walks." })],
      guard());
    expect(p.ok).toBe(true);
    if (p.ok) expect(p.checks!.warnings.length).toBeGreaterThan(0);
  });
  it("keeps the swap when the planned model has no rate", () => {
    const g = guard({ estimate: (_s, m) => m === "muse_video_2_0"
      ? null : 10,
    need: (s) => ({ shot: s.id, needs: ["text-to-video"],
      seconds: s.seconds, ratio: "16:9", planned: "muse_video_2_0" }) });
    const p = planFilm(sheet(), [shot("a")], g);
    expect(p.ok && p.checks!.swaps[0]?.shot).toBe("a");
  });
  it("refuses when no model fits, naming the shot", () => {
    const g = guard({ estimate: () => null });
    const p = planFilm(sheet(), [shot("a")], g);
    expect(!p.ok && p.message).toContain("shot a");
  });
});

describe("minimum take length", () => {
  const base = { prompt: TEXT, seconds: 0, id: "s" };
  const lim = { min: 4, max: 15 };
  it("joins short pieces instead of going below the minimum", () => {
    const t = splitTakes({ ...base, seconds: 7 }, 2, undefined);
    expect(t.length).toBe(4);
    const j = splitTakes({ ...base, seconds: 7 }, 5, lim);
    expect(j.map((x) => x.seconds)).toEqual([7]);
    const k = splitTakes({ ...base, seconds: 9 }, 5, lim);
    expect(k.map((x) => x.seconds)).toEqual([4.5, 4.5]);
  });
  it("lengthens one short scene and marks the trim", () => {
    const t = splitTakes({ ...base, seconds: 1.75 }, 8, lim);
    expect(t).toHaveLength(1);
    expect(t[0]!.seconds).toBe(4);
    expect(t[0]!.trim).toBe(1.75);
  });
  it("moves up to the next length in a closed set", () => {
    const t = splitTakes({ ...base, seconds: 5 }, 8,
      { min: 4, max: 8, only: [4, 6, 8] });
    expect(t[0]!.seconds).toBe(6);
    expect(t[0]!.trim).toBe(5);
  });
  it("never makes a take above the model's longest", () => {
    const t = splitTakes({ ...base, seconds: 30 }, 20,
      { min: 4, max: 8, only: [4, 6, 8] });
    expect(t.every((x) => x.seconds <= 8)).toBe(true);
  });
  it("refuses a minimum above the longest take", () => {
    expect(() => splitTakes({ ...base, seconds: 9 }, 3, lim)).toThrow();
  });
  it("reads the limits from the rule table", () => {
    expect(takeLimits("muse_video_2_0", "generate"))
      .toEqual({ min: 4, max: 30 });
    expect(takeLimits("happy_wan", "t2v")).toEqual({ min: 2, max: 45 });
    expect(takeLimits("nope", "x")).toBeNull();
  });
  it("leaves no take below the minimum for any length", () => {
    for (let s = 1; s <= 40; s += 0.25) {
      const t = splitTakes({ ...base, seconds: s }, 8, lim);
      expect(t.every((x) => x.seconds >= 4 - 1e-9)).toBe(true);
    }
  });
});
