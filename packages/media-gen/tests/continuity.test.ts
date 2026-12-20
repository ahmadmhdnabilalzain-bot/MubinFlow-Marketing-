import { describe, expect, it } from "vitest";
import {
  emptyContinuity, planFilm, readContinuity, splitTakes, toSheet,
  Sheet, type ContinuitySheet,
} from "../src";

function kit(): ContinuitySheet {
  const c = emptyContinuity();
  c.characters.push({ id: "noor", name: "Noor (AI character)",
    references: ["refs/noor-front.png", "refs/noor-side.png"],
    identity: { kind: "element", id: "elem_1234" } });
  c.products.push({ id: "jar", name: "Date jar",
    references: ["refs/jar-front.png"] });
  c.places.push({ id: "shop", name: "Shop", references: ["refs/shop.png"] });
  c.wardrobe.push({ id: "navy", note: "navy linen shirt" });
  c.light.push({ id: "warm", note: "low warm window light",
    references: ["refs/light.png"] });
  c.lens.push({ id: "35", note: "35 mm, shallow depth" });
  c.grade.push({ id: "film", note: "soft teal and amber grade" });
  return c;
}
const base = { prompt: "she lifts the jar", seconds: 4 };

describe("the continuity sheet", () => {
  it("reads a good sheet and refuses a stray field", () => {
    expect(readContinuity(kit()).ok).toBe(true);
    const bad = readContinuity({ ...kit(), extra: 1 });
    expect(bad.ok).toBe(false);
  });
  it("refuses a malformed identity id", () => {
    const c = kit();
    c.characters[0]!.identity = { kind: "element", id: "x" };
    expect(readContinuity(c).ok).toBe(false);
  });
});

describe("the voice of a character", () => {
  const voice = { id: "voice-noor-001", language: "ar" as const,
    note: "calm, Gulf-sounding by the voice chosen" };
  it("reads a character with a voice and a note", () => {
    const c = kit(); c.characters[0]!.voice = voice;
    const r = readContinuity(c);
    expect(r.ok && r.sheet.characters[0]!.voice).toEqual(voice);
  });
  it("refuses a voice in a third language or with a short id", () => {
    for (const v of [{ ...voice, language: "hi" }, { ...voice, id: "x" },
      { ...voice, form: "gulf" }]) {
      const c: any = kit(); c.characters[0].voice = v;
      expect(readContinuity(c).ok).toBe(false);
    }
  });
  it("gives a product or place no voice", () => {
    const c: any = kit(); c.products[0].voice = voice;
    expect(readContinuity(c).ok).toBe(false);
  });
});

describe("planning a film", () => {
  it("gives every shot the references, identity and looks", () => {
    const r = planFilm(kit(), [{ ...base, id: "s1", characters: ["noor"],
      products: ["jar"], place: "shop", wardrobe: "navy", light: "warm",
      lens: "35", grade: "film" }]);
    if (!r.ok) throw new Error(r.message);
    const s = r.shots[0]!;
    expect(s.references.map((x) => x.file)).toEqual(["refs/noor-front.png",
      "refs/noor-side.png", "refs/jar-front.png", "refs/shop.png",
      "refs/light.png"]);
    expect(s.identities).toEqual([{ kind: "element", id: "elem_1234" }]);
    expect(s.looks).toHaveLength(4);
  });
  it("refuses a character or product with no reference", () => {
    const c = kit();
    c.characters.push({ id: "sam", name: "Sam", references: [] });
    c.products.push({ id: "box", name: "Box", references: [] });
    for (const k of [{ characters: ["sam"] }, { products: ["box"] },
      { characters: ["ghost"] }, { products: ["ghost"] }]) {
      const r = planFilm(c, [{ ...base, id: "s1", ...k }]);
      expect(r.ok).toBe(false);
    }
  });
  it("accepts a trained identity with no pictures", () => {
    const c = kit();
    c.characters.push({ id: "lina", name: "Lina", references: [],
      identity: { kind: "element", id: "elem_77" } });
    expect(planFilm(c, [{ ...base, id: "s1", characters: ["lina"] }]).ok)
      .toBe(true);
  });
  it("refuses unknown looks, repeated ids and a chain from nothing", () => {
    expect(planFilm(kit(), [{ ...base, id: "a", grade: "nope" }]).ok)
      .toBe(false);
    expect(planFilm(kit(), [{ ...base, id: "a" }, { ...base, id: "a" }]).ok)
      .toBe(false);
    expect(planFilm(kit(), [{ ...base, id: "a", chain: true }]).ok)
      .toBe(false);
  });
});

describe("chaining", () => {
  it("plans a long scene as chained takes", () => {
    const t = splitTakes({ ...base, seconds: 20, id: "run",
      characters: ["noor"] }, 8);
    expect(t.map((x) => x.id)).toEqual(["run-t1", "run-t2", "run-t3"]);
    expect(t.map((x) => x.chain)).toEqual([false, true, true]);
    expect(t.reduce((a, x) => a + x.seconds, 0)).toBeCloseTo(20);
    expect(Math.max(...t.map((x) => x.seconds))).toBeLessThanOrEqual(8);
  });
  it("starts a chained shot from the last frame before it", () => {
    const r = planFilm(kit(), splitTakes({ ...base, seconds: 12, id: "w",
      characters: ["noor"] }, 6));
    if (!r.ok) throw new Error(r.message);
    const [a, b] = r.shots as [typeof r.shots[0], typeof r.shots[0]];
    expect(b.firstFrameOf).toBe(a.id);
    const first = toSheet(a);
    expect(typeof first).not.toBe("string");
    expect(toSheet(b)).toMatch(/needs the last frame/);
    const second = toSheet(b, "frames/w-t1-last.png") as Sheet;
    expect(Sheet.safeParse(second).success).toBe(true);
    expect(second.references?.at(-1)).toEqual({
      file: "frames/w-t1-last.png", role: "first-frame" });
    expect(toSheet(a, "frames/x.png")).toMatch(/does not chain/);
  });
});
