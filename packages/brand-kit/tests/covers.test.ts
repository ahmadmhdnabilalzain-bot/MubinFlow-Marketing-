import { describe, expect, it } from "vitest";
import { COVERS, coverFiles, inkOutside } from "../src/covers";
import { decodePng } from "../src/raster";
import { groundHex } from "../src/svg";
import { parseIdentity } from "../src";
import { sidra } from "./brands";

const id = parseIdentity(sidra);

describe("social covers", () => {
  const files = coverFiles(id);
  it("writes every platform, light and dark, all checks passing", () => {
    expect(files).toHaveLength(COVERS.length * 2);
    for (const f of files) for (const c of f.checks) expect(c.ok).toBe(true);
  });
  it("fails when ink is planted outside the safe box", () => {
    const f = files[0]!, im = decodePng(f.bytes);
    expect(inkOutside(im, groundHex(id, "colour"), COVERS[0]!)).toBe(0);
    im.data[0] = 0; im.data[1] = 0; im.data[2] = 0;
    expect(inkOutside(im, groundHex(id, "colour"), COVERS[0]!)).toBe(1);
  });
});
