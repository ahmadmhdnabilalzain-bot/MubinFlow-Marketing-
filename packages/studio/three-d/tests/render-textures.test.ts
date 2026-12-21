// FIX-INTEG-2 item 3: render-shot answered 404 for the demo label when
// no texture folder was named, and the page's own error said nothing.
// Now the package's own assets are the default, and a missing file is
// named in the refusal.
import { mkdtempSync } from "node:fs";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_TEXTURES, packShot, threeRenderer } from "../src";

const out = () => mkdtempSync(path.join(tmpdir(), "three-tex-"));
const av = await threeRenderer.available();
const shot = () => packShot({ width: 270, height: 480, seconds: 1 });

describe("the label texture of the demo shots", () => {
  it("the default texture folder holds the label", () => {
    expect(existsSync(path.join(DEFAULT_TEXTURES, "label-demo.png")))
      .toBe(true);
  });
  describe.skipIf(!av.ok)("rendered in Three.js", () => {
    it("renders with no texture folder named (no 404)", async () => {
      const r = await threeRenderer.render(shot(),
        { outDir: out(), from: 1, to: 1, samples: 2 });
      expect(r.files).toHaveLength(1);
    }, 60_000);
    it("a folder without the file is refused by name", async () => {
      await expect(threeRenderer.render(shot(), { outDir: out(), from: 1,
        to: 1, samples: 2, textureDir: out() }))
        .rejects.toThrow(/label-demo\.png/);
    }, 60_000);
  });
});
