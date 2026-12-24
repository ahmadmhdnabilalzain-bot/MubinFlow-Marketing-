import { describe, expect, it } from "vitest";
import { MARKETING_EFFECT_NAMES, MARKETING_OFFERED_EFFECTS, PRESET_NAMES }
  from "@payroll/marketing-site-shaders";
import { marketingBuildCatalogue, marketingCounts } from "../src";
import { EFFECT_META } from "../src/effect-meta";
import { parseSoundFile, parseWebFile } from "../src/read-library";

const cat = marketingBuildCatalogue();

describe("catalogue", () => {
  it("holds every effect, preset, web entry and sound note", () => {
    const n = marketingCounts(cat);
    expect(n.effect).toBe(PRESET_NAMES.length
      + MARKETING_OFFERED_EFFECTS.length);
    expect(n.library).toBeGreaterThan(250);
    expect(n.sound).toBeGreaterThan(10);
    expect(n.design).toBe(2);
  });
  it("has a metadata row for every effect and none extra", () => {
    const names = [...PRESET_NAMES, ...MARKETING_EFFECT_NAMES].sort();
    expect(Object.keys(EFFECT_META).sort()).toEqual(names);
  });
  it("gives every item a unique id, title and source", () => {
    expect(new Set(cat.items.map((i) => i.id)).size)
      .toBe(cat.items.length);
    for (const i of cat.items) {
      expect(i.title.length).toBeGreaterThan(0);
      expect(i.source.length).toBeGreaterThan(0);
    }
  });
  it("parses a web entry with its fields and a stable id", () => {
    const md = "# T\n\n### Glass panels (https://x.example/a)\n"
      + "- Sector: demo\n- Idea: frosted glass\n  over a video\n"
      + "- Techniques: glass-refraction, dark-ui\n"
      + "- Built with: Three.js and GSAP\n\n"
      + "### Glass panels (https://x.example/b)\n- Idea: again\n";
    const [a, b] = parseWebFile("x.md", md, "skills/x.md");
    expect(a).toMatchObject({ id: "web/x/glass-panels",
      title: "Glass panels", url: "https://x.example/a",
      sector: "demo", weight: "rich" });
    expect(a!.summary).toBe("frosted glass over a video");
    expect(a!.stacks).toEqual(expect.arrayContaining(["three", "gsap"]));
    expect(b!.id).toBe("web/x/glass-panels-2");
  });
  it("takes a sound note's title and first paragraph", () => {
    const it = parseSoundFile("a-b.md", "# Title here\n\nVerified: "
      + "2026-12-01\n\nRead when mixing.\nSecond line.\n\n## H\n", "r");
    expect(it).toMatchObject({ id: "sound/a-b", title: "Title here",
      summary: "Read when mixing. Second line." });
  });
});
