import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingScoreItems, marketingScoreItem,
  MARKETING_SCORE, type MarketingItem } from "../src";

const cat = marketingBuildCatalogue();
const top = (b: Parameters<typeof marketingScoreItems>[1], n = 3) =>
  marketingScoreItems(cat.items, b).slice(0, n).map((h) => h.item.id);

const mk = (over: Partial<MarketingItem>): MarketingItem => ({
  id: "t/x", kind: "effect", title: "Plain", summary: "", tags: [],
  moods: [], stacks: [], weight: "standard", source: "s", ...over });

describe("search ranking", () => {
  it("puts dark tech effects first for a dark, tech brief", () => {
    const ids = top({ mood: ["dark", "tech"], kinds: ["effect"] }, 4);
    expect(ids).toEqual(expect.arrayContaining(["effect/film",
      "effect/tunnel"]));
  });
  it("prefers light effects when quality is light", () => {
    const items = [mk({ id: "t/rich", weight: "rich", moods: ["calm"] }),
      mk({ id: "t/light", weight: "light", moods: ["calm"] })];
    const ids = marketingScoreItems(items,
      { quality: "light", mood: ["calm"] }).map((h) => h.item.id);
    expect(ids[0]).toBe("t/light");
  });
  it("finds no calm background drawn by code", () => {
    const ids = top({ mood: ["calm"], kinds: ["effect"] }, 9);
    expect(ids).toEqual(["effect/carousel"]);
  });
  it("ranks rich above light when quality is premium", () => {
    const hits = marketingScoreItems(cat.items,
      { quality: "rich", kinds: ["effect"] });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.item.weight === "rich")).toBe(true);
  });
  it("finds a technique entry by words in its title or tags", () => {
    const ids = top({ text: "glass refraction", kinds: ["library"] }, 5);
    expect(ids.length).toBeGreaterThan(0);
    const hit = cat.byId.get(ids[0]!)!;
    expect(`${hit.title} ${hit.tags.join(" ")} ${hit.summary}`
      .toLowerCase()).toMatch(/glass|refraction/);
  });
  it("finds sound notes for a sound brief", () => {
    const ids = top({ text: "dialogue premix", kinds: ["sound"] }, 2);
    expect(ids[0]).toBe("sound/dialogue-premix");
  });
  it("scores the weights it documents", () => {
    const it = mk({ moods: ["bold"], stacks: ["html"], weight: "rich" });
    expect(marketingScoreItem(it, { mood: ["bold"] }).score)
      .toBe(MARKETING_SCORE.mood);
    expect(marketingScoreItem(it, { stack: ["html"] }).score)
      .toBe(MARKETING_SCORE.stack);
    expect(marketingScoreItem(it, { stack: ["svelte"] }).score)
      .toBe(MARKETING_SCORE.stackMiss);
    expect(marketingScoreItem(it, { quality: "light" }).score)
      .toBe(MARKETING_SCORE.fitFar);
    expect(marketingScoreItem(it, { quality: "rich" }).score)
      .toBe(MARKETING_SCORE.fit);
  });
  it("keeps the documented weights", () => {
    expect({ ...MARKETING_SCORE }).toEqual({ title: 3, tag: 2,
      summary: 1, mood: 4, moodSoft: 2, stack: 3, stackMiss: -2,
      fit: 3, fitFar: -4 });
  });
  it("is deterministic and breaks ties by id", () => {
    const a = marketingScoreItems(cat.items, { mood: ["bold"] });
    const b = marketingScoreItems(cat.items, { mood: ["bold"] });
    expect(a.map((h) => h.item.id)).toEqual(b.map((h) => h.item.id));
    const flat = marketingScoreItems([mk({ id: "t/b" }),
      mk({ id: "t/a" })], {});
    expect(flat.map((h) => h.item.id)).toEqual(["t/a", "t/b"]);
  });
  it("drops items with no match and keeps all for an empty brief", () => {
    expect(marketingScoreItems(cat.items, { text: "zzzqqq" })).toEqual([]);
    expect(marketingScoreItems(cat.items, {}).length)
      .toBe(cat.items.length);
  });
  it("limits to the kinds asked for", () => {
    const hits = marketingScoreItems(cat.items,
      { mood: ["calm"], kinds: ["sound"] });
    expect(hits.every((h) => h.item.kind === "sound")).toBe(true);
  });
});
