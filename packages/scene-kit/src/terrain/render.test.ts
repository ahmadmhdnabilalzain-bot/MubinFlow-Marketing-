import { mkdtempSync, existsSync } from "node:fs";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPlace } from "./scene";
import { fakeFetch, BOX } from "./fixtures";
import { standInTown } from "./stand-in";
import { findBpyPython, renderFlyover } from "./render";
import { decodePng } from "./png";
import { writeFileSync } from "node:fs";

const have = !!findBpyPython();

describe.skipIf(!have)("blender flyover (needs bpy)", () => {
  it("renders a small real frame with terrain and buildings", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "terrain-"));
    const tex = path.join(dir, "ground.png");
    const b = await buildPlace({ bbox: BOX, cols: 33, rows: 33, width: 192,
      height: 108, flight: { kind: "orbit", altitude: 600, seconds: 2,
        fps: 30, clearance: 50, lookAhead: 0.1 } },
    { fetch: fakeFetch(), osm: standInTown(BOX, 2, 4), textureOut: tex });
    writeFileSync(tex, b.texturePng);
    const files = await renderFlyover(b.scene, { outDir: dir, samples: 4,
      engine: "cycles", to: 2 }); // two frames: a still check
    expect(files).toHaveLength(2);
    const png = decodePng(readFileSync(files[0]!));
    expect([png.width, png.height]).toEqual([192, 108]);
    const lum = new Set<number>();
    for (let i = 0; i < png.width * png.height; i += 11)
      lum.add(png.data[i * png.channels]!);
    expect(lum.size).toBeGreaterThan(15);
    expect(existsSync(path.join(dir, "timing.json"))).toBe(true);
  });
});
