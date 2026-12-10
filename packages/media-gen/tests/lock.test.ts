import { describe, expect, it } from "vitest";
import {
  addDraft, isLocked, latest, lockAsset, lockGate, newState, versionsOf,
  type Registry, type StressRecord, type StressTry,
} from "../src";

const dims = ["angle", "shot-size", "scene-light", "two-shot"] as const;
const tries = (n: number, ok = true): StressTry[] =>
  Array.from({ length: n }, (_, i) => ({ dimension: dims[i % 4]!,
    file: `t${i}.png`, matches: ok }));
const rec = (t: StressTry[]): StressRecord => ({ kind: "tries",
  tries: t, at: "2026-12-10T10:00:00Z" });
const person = (passed: boolean): StressRecord => ({ kind: "person",
  reviewer: "Reviewer A", passed, at: "2026-12-10T10:00:00Z" });

function reg(): Registry {
  let r: Registry = [];
  const a = addDraft(r, "noor", "character", "Noor, dry");
  if (a.ok) r = a.registry;
  const b = addDraft(r, "jar", "product", "Date jar");
  if (b.ok) r = b.registry;
  return r;
}

describe("the asset lock", () => {
  it("locks a character only on ten of ten covering tries", () => {
    const few = lockAsset(reg(), "noor", rec(tries(9)));
    expect(few.ok).toBe(false);
    const bad = lockAsset(reg(), "noor", rec(tries(10).map((t, i) =>
      i === 3 ? { ...t, matches: false } : t)));
    expect(bad.ok).toBe(false);
    const narrow = lockAsset(reg(), "noor", rec(tries(10)
      .map((t) => ({ ...t, dimension: "angle" as const }))));
    expect(narrow.ok).toBe(false);
    const good = lockAsset(reg(), "noor", rec(tries(10)));
    expect(good.ok).toBe(true);
    if (good.ok) expect(isLocked(good.registry, "noor")).toBe(true);
  });
  it("locks a product on a person's pass, not on tries", () => {
    expect(lockAsset(reg(), "jar", person(false)).ok).toBe(false);
    expect(lockAsset(reg(), "jar", rec(tries(10))).ok).toBe(false);
    expect(lockAsset(reg(), "jar", undefined).ok).toBe(false);
    expect(lockAsset(reg(), "jar", person(true)).ok).toBe(true);
  });
  it("makes a state change a new draft row, never an edit", () => {
    const l = lockAsset(reg(), "noor", rec(tries(10)));
    if (!l.ok) throw new Error("lock");
    const w = newState(l.registry, "noor", "Noor, wet");
    if (!w.ok) throw new Error("state");
    expect(latest(w.registry, "noor")?.status).toBe("draft");
    expect(isLocked(w.registry, "noor")).toBe(false);
    expect(versionsOf(w.registry, "noor").length).toBe(3);
    expect(l.registry.length).toBe(w.registry.length - 1);
  });
  it("refuses a duplicate, an unknown asset and a double lock", () => {
    expect(addDraft(reg(), "noor", "character", "x").ok).toBe(false);
    expect(newState(reg(), "nobody", "x").ok).toBe(false);
    const l = lockAsset(reg(), "jar", person(true));
    if (!l.ok) throw new Error("lock");
    expect(lockAsset(l.registry, "jar", person(true)).ok).toBe(false);
  });
});

describe("the gate before spend", () => {
  const shots = [{ id: "s1", prompt: "she lifts the jar", seconds: 4,
    characters: ["noor"], products: ["jar"], place: "shop" }];
  it("refuses a film that uses a draft or unknown asset", () => {
    const out = lockGate(reg(), shots);
    expect(out.ok).toBe(false);
    if (!out.ok) {
      expect(out.unlocked.map((u) => u.asset))
        .toEqual(["noor", "jar", "shop"]);
      expect(out.message).toContain("refused before spend");
    }
  });
  it("passes once every asset in frame is locked", () => {
    let r = reg();
    const s = addDraft(r, "shop", "place", "Shop");
    if (s.ok) r = s.registry;
    for (const [id, st] of [["noor", rec(tries(10))],
      ["jar", person(true)], ["shop", person(true)]] as const) {
      const l = lockAsset(r, id, st);
      if (l.ok) r = l.registry;
    }
    expect(lockGate(r, shots).ok).toBe(true);
  });
  it("refuses a kind mismatch", () => {
    const out = lockGate(reg(), [{ id: "s", prompt: "p", seconds: 3,
      products: ["noor"] }]);
    expect(out.ok).toBe(false);
  });
});
