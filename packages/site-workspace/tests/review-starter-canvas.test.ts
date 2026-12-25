// An unchanged starter file may use a 2D canvas. So every one that does
// is named here with what it paints: light, grain, lines, particles,
// text or the client's own pictures, never a named object (5ad). A new
// one fails here until someone has looked at what it draws.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname,
  "../../../skills/web-developer/templates");

const PAINTS: Record<string, string> = {
  "cap-aiux-starter/src/field.js": "flowing lines",
  "cap-camera-starter/src/rig/chrome.js": "film grain",
  "cap-depth-starter/src/plates.js": "the client's own pictures",
  "cap-gpgpu-starter/src/lib/targets.js": "text, sampled for particles",
  "cap-scrollseq-starter/src/draw.js": "the client's own frames",
  "cap-scrollseq-starter/src/ink.js": "nothing shown: reads frame pixels",
  "micro-starter/src/field.ts": "a field of short lines",
  "spatial-starter/src/materials/metal.tsx": "a brushed-metal streak map",
};

describe("starters that use a 2D canvas", () => {
  it("are exactly the ones looked at", () => {
    const found = globSync("*/src/**/*.{js,jsx,ts,tsx,html}", { cwd: ROOT })
      .filter((f) => /getContext\(\s*['"]2d/.test(
        readFileSync(path.join(ROOT, f), "utf8")));
    expect(found.sort()).toEqual(Object.keys(PAINTS).sort());
  });
});
