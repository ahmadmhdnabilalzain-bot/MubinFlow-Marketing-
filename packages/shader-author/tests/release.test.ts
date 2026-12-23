// Every graphics object an authored renderer makes is deleted again,
// on dispose and when a later pass does not build.
import { describe, expect, it } from "vitest";
import { authoredRenderer } from "../src/render";

function rig(failOn = Infinity) {
  const live = new Set<object>();
  let shaders = 0;
  const gl = new Proxy({ canvas: { width: 4, height: 4 } } as
    Record<string, unknown>, {
    get: (t, k: string) => {
      if (k in t) return t[k];
      if (/^create/.test(k)) return () => {
        const o = {}; live.add(o); return o;
      };
      if (/^delete/.test(k)) return (o: object) => { live.delete(o); };
      if (k === "getShaderParameter")
        return () => ++shaders < failOn;
      if (/^get/.test(k)) return () => true;
      return /^[A-Z_0-9]+$/.test(k) ? k : () => undefined;
    } });
  return { gl: gl as never, live };
}
const passes = [{ name: "a", source: "x" }, { name: "b", source: "y" }];

describe("authored renderer graphics memory", () => {
  it("frees everything on dispose", () => {
    const { gl, live } = rig();
    const d = authoredRenderer(gl, passes as never, []);
    if (!d.ok) throw new Error(d.log);
    d.dispose();
    expect(live.size).toBe(0);
  });
  it("frees the earlier passes when a later one fails", () => {
    const { gl, live } = rig(4);
    expect(authoredRenderer(gl, passes as never, []).ok).toBe(false);
    expect(live.size).toBe(0);
  });
});
