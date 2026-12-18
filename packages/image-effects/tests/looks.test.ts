import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MARKETING_LOOKS, MARKETING_PRESETS, MARKETING_ENGINES } from "../src";

const raw = JSON.parse(readFileSync(new URL("../src/looks.json",
  import.meta.url), "utf8")) as { slug: string; controls: string[] }[];

describe("control sheets", () => {
  it("hold every page of the image-effect-editor unit", () => {
    expect(MARKETING_LOOKS.length).toBe(84);
    expect(new Set(MARKETING_LOOKS.map((l) => l.slug)).size).toBe(84);
  });

  it("parse every range line of the capture into a control", () => {
    for (const r of raw) {
      const want = r.controls.filter((c) => /\.\./.test(c)).length;
      const got = MARKETING_LOOKS.find((l) => l.slug === r.slug)!;
      expect(got.controls.length, r.slug).toBe(want);
    }
  });

  it("give each control a unique key and a default inside its range", () => {
    for (const l of MARKETING_LOOKS) {
      const keys = l.controls.map((c) => c.key);
      expect(new Set(keys).size, l.slug).toBe(keys.length);
      for (const c of l.controls) {
        expect(c.min, `${l.slug}.${c.key}`).toBeLessThan(c.max);
        expect(c.def).toBeGreaterThanOrEqual(c.min);
        expect(c.def).toBeLessThanOrEqual(c.max);
        expect(c.step).toBeGreaterThan(0);
      }
    }
  });

  it("match the catalogue (scripts/gen-looks.mjs --check)", () => {
    execFileSync("node", ["scripts/gen-looks.mjs", "--check"],
      { cwd: new URL("..", import.meta.url).pathname });
  });
});

describe("presets", () => {
  it("name a working engine for every page, and no stray page", () => {
    const slugs = new Set(MARKETING_LOOKS.map((l) => l.slug));
    for (const l of MARKETING_LOOKS) {
      const p = MARKETING_PRESETS[l.slug];
      expect(p, l.slug).toBeDefined();
      expect(MARKETING_ENGINES[p!.engine], l.slug).toBeTypeOf("function");
    }
    for (const s of Object.keys(MARKETING_PRESETS)) {
      expect(slugs.has(s), s).toBe(true);
    }
  });
});
