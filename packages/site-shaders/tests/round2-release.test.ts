// The shaders of a drawn effect are deleted once its program is linked,
// and nothing is left when it does not build.
import { describe, expect, it } from "vitest";
import { makeDrawer } from "../src/gl";
import { buildPreset } from "../src/presets";

function rig(o: { compiles?: boolean; links?: boolean } = {}) {
  const live = new Set<object>();
  const gl = new Proxy({} as Record<string, unknown>, {
    get: (_t, k: string) => {
      if (k === "createShader" || k === "createProgram") return () => {
        const made = {}; live.add(made); return made;
      };
      if (k === "deleteShader" || k === "deleteProgram")
        return (x: object) => { live.delete(x); };
      if (k === "getShaderParameter") return () => o.compiles !== false;
      if (k === "getProgramParameter") return () => o.links !== false;
      return /^[A-Z_0-9]+$/.test(k) ? k : () => ({});
    } });
  return { gl: gl as never, live };
}
const preset = buildPreset("orb", ["#101820", "#ff2d2d"]);

describe("the drawer's shaders", () => {
  it("are deleted after linking, leaving the program", () => {
    const { gl, live } = rig();
    makeDrawer(gl, preset);
    expect(live.size).toBe(1);
  });
  it.each([{ compiles: false }, { links: false }])(
    "leave nothing when %o", (o) => {
      const { gl, live } = rig(o);
      expect(() => makeDrawer(gl, preset)).toThrow();
      expect(live.size).toBe(0);
    });
});
