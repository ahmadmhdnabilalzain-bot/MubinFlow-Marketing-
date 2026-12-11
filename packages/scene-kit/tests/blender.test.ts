import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyTextures, findBpyPython, makeArcade, pbrFromAlbedo, writeMaps,
  writeModel, SET_PALETTE, decodePng, makeSeamless,
} from "../src/textures/index";
import { standIn } from "./textures-standin";

const maybe = findBpyPython() ? describe : describe.skip;

maybe("Blender (bpy)", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "tex-"));
  const maps = writeMaps(dir, "t", pbrFromAlbedo(makeSeamless(
    standIn(128))));
  const spread = (file: string) => {
    const r = decodePng(readFileSync(file));
    const seen = new Set<number>();
    for (let i = 0; i < r.w * r.h; i++) seen.add(r.data[i * 4]!);
    return { w: r.w, h: r.h, colours: seen.size };
  };
  it("draws a textured sphere at the size asked", async () => {
    const out = path.join(dir, "s.png");
    await applyTextures({ model: "primitive:sphere", maps, size: [160, 120],
      samples: 4, out });
    const s = spread(out);
    expect([s.w, s.h]).toEqual([160, 120]);
    expect(s.colours).toBeGreaterThan(30);
  });
  it("draws a depth picture of a generated model", async () => {
    const obj = writeModel(dir, "arc", makeArcade({ seed: 1 }), SET_PALETTE);
    const out = path.join(dir, "d.png");
    await applyTextures({ model: obj, maps, mode: "depth", size: [128, 72],
      samples: 2, out });
    expect(spread(out).colours).toBeGreaterThan(5);
  });
});
