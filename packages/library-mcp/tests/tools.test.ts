import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingBrowse, marketingDesign,
  marketingExport, marketingInspect, marketingOfferedFormats,
  marketingReadEntry, marketingSearch, marketingStatus } from "../src";
import { sidra } from "../../brand-kit/tests/brands";

const cat = marketingBuildCatalogue();
const BRAND = ["#1F4D3A", "#B07A1E", "#F7F1E3"];

describe("tools", () => {
  it("status counts the library and names the formats", () => {
    const s = marketingStatus(cat);
    expect(s.total).toBe(cat.items.length);
    expect(s.exportFormats).toContain("html");
    expect(s.billing).toMatch(/no paid/);
    expect(s.quota).toMatchObject({ limited: false, exportsLeft: null,
      downloadsLeft: null });
  });
  it("status lists the words search understands", () => {
    const v = marketingStatus(cat).vocabulary;
    expect(v.moods).toContain("calm");
    expect(v.stacks).toContain("html");
    expect(v.weights).toEqual(["light", "standard", "rich"]);
    expect(v.moods).toEqual([...v.moods].sort());
  });
  it("browse and search say where the next page starts", () => {
    const b = marketingBrowse(cat, { kind: "effect", limit: 5 });
    if (!("nextOffset" in b)) throw new Error("no nextOffset");
    expect(b.nextOffset).toBe(5);
    if (!("total" in b)) throw new Error("no total");
    const last = marketingBrowse(cat, { kind: "effect", offset: b.total
      - 2, limit: 5 });
    if (!("nextOffset" in last)) throw new Error("no nextOffset");
    expect(last.nextOffset).toBeNull();
    const s1 = marketingSearch(cat, { text: "gradient", limit: 2 });
    expect(s1.nextOffset).toBe(2);
    const s2 = marketingSearch(cat, { text: "gradient", offset:
      s1.total - 1, limit: 2 });
    expect(s2.nextOffset).toBeNull();
  });
  it("inspect lists an effect's controls and their ranges", () => {
    const r = marketingInspect(cat, "effect/gallery");
    if (!r.ok) throw new Error(r.error.message);
    const by = Object.fromEntries((r.controls as { name: string;
      min?: number; max?: number }[]).map((c) => [c.name, c]));
    expect(by.colours).toMatchObject({ min: 2, max: 6 });
    expect(by.atlas).toBeDefined();
    const plain = marketingInspect(cat, "effect/tilt");
    if (!plain.ok) throw new Error(plain.error.message);
    expect((plain.controls as { name: string }[]).map((c) => c.name))
      .toContain("atlas");
  });
  it("browse lists the kinds, then a page of one kind", () => {
    const g = marketingBrowse(cat, {});
    expect(g).toHaveProperty("groups");
    const p = marketingBrowse(cat, { kind: "effect", limit: 5 });
    expect(p).toMatchObject({ kind: "effect", offset: 0 });
    if (!("items" in p)) throw new Error("no items");
    expect(p.items).toHaveLength(5);
    expect(p.items[0]).not.toHaveProperty("text");
  });
  it("search returns ranked hits with reasons", () => {
    const r = marketingSearch(cat, { brand: "Dubai dental clinic",
      mood: ["calm"], stack: ["html"], quality: "light", limit: 3 });
    expect(r.hits).toHaveLength(3);
    expect(r.hits[0]!.score).toBeGreaterThanOrEqual(r.hits[1]!.score);
    expect(r.hits[0]!.reasons.length).toBeGreaterThan(0);
  });
  it("inspect shows an effect with its formats", () => {
    const r = marketingInspect(cat, "effect/tilt");
    expect(r).toMatchObject({ ok: true,
      item: { id: "effect/tilt", kind: "effect" } });
    expect(r.ok && r.exportFormats).toEqual(marketingOfferedFormats());
  });
  it("exports html in brand colours, self-contained", () => {
    const r = marketingExport(cat, { id: "effect/tilt",
      colours: BRAND, elementId: "hero-fx", atlas: "atlas.jpg" });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.text).toContain("hero-fx");
    expect(r.text).toContain("<script");
    expect(r.bytes).toBeGreaterThan(1000);
  });
  it("offers react or svelte only when the package does", () => {
    for (const f of ["react", "svelte"] as const) {
      const r = marketingExport(cat, { id: "effect/wobble",
        colours: BRAND, format: f, atlas: "atlas.jpg" });
      if (marketingOfferedFormats().includes(f)) {
        expect(r.ok).toBe(true);
      } else {
        expect(r).toMatchObject({ ok: false,
          error: { code: "format_unavailable" } });
      }
    }
  });
  it("reads a web entry, a sound note and the design guide", () => {
    const web = cat.items.find((i) => i.kind === "library")!;
    const w = marketingReadEntry(cat, web.id);
    expect(w.ok && w.text.startsWith("### ")).toBe(true);
    const s = marketingReadEntry(cat, "sound/dialogue-premix");
    expect(s.ok && s.text).toContain("# ");
    const d = marketingReadEntry(cat, "design/design-md-guide");
    expect(d.ok && d.text).toContain("DESIGN.md");
  });
  it("writes a DESIGN.md from a signed identity", () => {
    const r = marketingDesign({ identity: sidra, space: 4 });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.name).toBe("Sidra Tea House");
    expect(r.text).toContain("## Approved pairs");
    expect(r.text).toContain("Base unit 4px");
  });
});

describe("refusals", () => {
  it("refuses unknown ids with near suggestions", () => {
    for (const r of [marketingInspect(cat, "effect/beamz"),
      marketingReadEntry(cat, "sound/nope"),
      marketingExport(cat, { id: "effect/nope", colours: BRAND })]) {
      expect(r).toMatchObject({ ok: false,
        error: { code: "unknown_id" } });
    }
    const near = marketingInspect(cat, "effect/beamz");
    expect(!near.ok && near.error.hint).toContain("effect/helix");
    expect(!near.ok && near.error.hint).not.toContain("effect/beams");
  });
  it("refuses export of a non-effect and text of an effect", () => {
    expect(marketingExport(cat, { id: "sound/dialogue-premix",
      colours: BRAND })).toMatchObject({ error:
      { code: "not_exportable" } });
    expect(marketingReadEntry(cat, "effect/tilt")).toMatchObject({
      error: { code: "not_text" } });
  });
  it("refuses a colour that is not a hex", () => {
    expect(marketingExport(cat, { id: "effect/tilt",
      colours: ["red", "#000000"] })).toMatchObject({ error:
      { code: "bad_colour" } });
  });
  it("refuses a broken identity without throwing", () => {
    expect(marketingDesign({ identity: { name: "x" } })).toMatchObject({
      ok: false, error: { code: "invalid_identity" } });
  });
});
