import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingRegistryFind,
  marketingRegistryIndex, marketingRegistryName, marketingRegistryPage }
  from "../src";

const cat = marketingBuildCatalogue();

describe("shadcn-compatible registry", () => {
  it("names every item once, none with a slash", () => {
    const idx = marketingRegistryIndex(cat, "https://x.test");
    const names = idx.items.map((i) => i.name);
    expect(names).toHaveLength(cat.items.length);
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((n) => /^[a-z0-9-]+$/.test(n))).toBe(true);
    expect(idx.$schema).toMatch(/registry\.json$/);
  });
  it("keeps contents out of the index and in the item file", () => {
    const idx = marketingRegistryIndex(cat, "https://x.test");
    const beams = idx.items.find((i) => i.name === "effect-beams")!;
    expect(beams.files.every((f) => f.content === undefined)).toBe(true);
    const full = marketingRegistryFind(cat, "effect-beams")!;
    const html = full.files.find((f) => f.path === "effects/beams.html")!;
    expect(html.content).toContain("mf-fx-beams");
    expect(html.target).toBe("public/marketing/beams.html");
  });
  it("installs a text entry as a markdown note", () => {
    const f = marketingRegistryFind(cat, "design-design-md-guide")!;
    expect(f.files[0]!.target).toBe(
      "docs/marketing/design-design-md-guide.md");
    expect(f.files[0]!.content!.length).toBeGreaterThan(200);
  });
  it("tells how to use each item and what it depends on", () => {
    const beams = marketingRegistryFind(cat, "effect-beams")!;
    expect(beams.dependencies).toEqual([]);
    expect(beams.docs).toContain("width and a height");
    expect(beams.meta).toMatchObject({ kind: "effect", weight: "standard",
      needsPictures: false });
    const g = marketingRegistryFind(cat, "effect-gallery")!;
    expect(g.docs).toContain("picture atlas");
  });
  it("has a page with every effect and its install command", () => {
    const page = marketingRegistryPage(cat, "https://x.test");
    for (const i of cat.items.filter((x) => x.kind === "effect")) {
      expect(page).toContain(`npx shadcn@latest add https://x.test/r/${
        marketingRegistryName(i.id)}.json`);
    }
    expect(page).toContain("public/marketing");
  });
  it("returns null for a name that is not an item", () => {
    expect(marketingRegistryFind(cat, "effect-nope")).toBeNull();
    expect(marketingRegistryName("effect/beams")).toBe("effect-beams");
  });
});
