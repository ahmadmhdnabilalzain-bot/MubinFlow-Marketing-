import { describe, expect, it } from "vitest";
import {
  addDraft, emptyContinuity, lockAsset, planFilm,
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
    request: (s) => ({ model: "seedance_2_5", mode: "t2v",
      fields: { duration: s.seconds, ratio: "16:9" } }),
    need: (s) => ({ shot: s.id, needs: ["text-to-video"],
      seconds: s.seconds, ratio: "16:9" }),
    estimate: () => 10, ...over };
}

describe("film checks before spend", () => {
  it("passes a clean film and keeps the chosen models", () => {
    const p = planFilm(sheet(), [shot("a")], guard());
    expect(p.ok).toBe(true);
    if (p.ok) expect(p.checks?.models.a).toBe("seedance_2_5");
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
    const g = guard({ request: () => ({ model: "seedance_2_5",
      mode: "t2v", fields: { duration: 99 } }) });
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
    const g = guard({ estimate: (_s, m) => m === "seedance_2_5"
      ? null : 10,
    need: (s) => ({ shot: s.id, needs: ["text-to-video"],
      seconds: s.seconds, ratio: "16:9", planned: "seedance_2_5" }) });
    const p = planFilm(sheet(), [shot("a")], g);
    expect(p.ok && p.checks!.swaps[0]?.shot).toBe("a");
  });
  it("refuses when no model fits, naming the shot", () => {
    const g = guard({ estimate: () => null });
    const p = planFilm(sheet(), [shot("a")], g);
    expect(!p.ok && p.message).toContain("shot a");
  });
});
