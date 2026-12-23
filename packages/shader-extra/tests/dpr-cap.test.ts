import { afterEach, describe, expect, it } from "vitest";
import { pixelRatio } from "../src/mount";

const g = globalThis as { devicePixelRatio?: number | undefined };
const real = g.devicePixelRatio;
afterEach(() => { g.devicePixelRatio = real; });

describe("the extra shader runtime's pixel ratio (webgl-budget)", () => {
  it("never passes 2, whatever ceiling a block asks for", () => {
    g.devicePixelRatio = 3;
    expect(pixelRatio(3)).toBe(2);
    expect(pixelRatio(1.5)).toBe(1.5);
  });
  it("follows a plain screen and the block's lower ceiling", () => {
    g.devicePixelRatio = 1;
    expect(pixelRatio(3)).toBe(1);
    g.devicePixelRatio = undefined;
    expect(pixelRatio(2)).toBe(1);
  });
});
