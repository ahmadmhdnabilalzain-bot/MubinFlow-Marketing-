// The library offers no effect that draws an object in code, and exports
// a card effect only with the order's pictures (5ad, 4sf, 4tn).
import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingCopyPrompt, marketingExport,
  marketingInspect, marketingRegistryFind, marketingRegistryIndex }
  from "../src";

const cat = marketingBuildCatalogue();
const COL = ["#101820", "#2d6bff", "#ffee2d"];
const DRAWN = ["orb", "blob", "glass", "sculpt", "star", "glow"];
const why = expect.stringMatching(/objects are never drawn in code/);
const refused = { ok: false, error: { code: "drawn_object", message: why } };

describe("drawn effects", () => {
  it.each(DRAWN)("does not list %s and refuses it by name", (n) => {
    const id = `effect/${n}`;
    expect(cat.byId.has(id)).toBe(false);
    expect(marketingExport(cat, { id, colours: COL })).toMatchObject(refused);
    expect(marketingInspect(cat, id)).toMatchObject(refused);
    expect(marketingCopyPrompt(cat, { id, colours: COL }))
      .toMatchObject(refused);
    expect(marketingRegistryFind(cat, `effect-${n}`)).toBeNull();
  });
  it("leaves them out of the registry index", () => {
    const names = marketingRegistryIndex(cat, "https://x.test").items
      .map((i) => i.name);
    for (const n of DRAWN) expect(names).not.toContain(`effect-${n}`);
  });
});

describe("card effects", () => {
  it.each(["gallery", "carousel", "marquee"])("need pictures: %s", (n) => {
    const id = `effect/${n}`;
    expect(marketingExport(cat, { id, colours: COL })).toMatchObject({
      ok: false, error: { code: "atlas_needed" } });
    expect(marketingExport(cat, { id, colours: COL, atlas: "a.jpg" }).ok)
      .toBe(true);
  });
  it("say the atlas is required", () => {
    const r = marketingInspect(cat, "effect/gallery");
    expect(r.ok && r.controls).toContainEqual(
      expect.objectContaining({ name: "atlas", required: true }));
  });
  it("install from the registry pointing at the site's own atlas", () => {
    const f = marketingRegistryFind(cat, "effect-gallery")!;
    expect(f.files[0]!.content).toContain("/marketing/atlas.jpg");
    expect(f.docs).toContain("public/marketing/atlas.jpg");
  });
});
