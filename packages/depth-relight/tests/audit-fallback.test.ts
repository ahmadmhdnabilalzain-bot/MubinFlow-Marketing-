// A GPU that will not build the shader still shows the photo.
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountRelight } from "../src/mount";

afterEach(() => vi.unstubAllGlobals());

/** The caller's canvas (2D) and ours (WebGL), as stand-ins. */
function rig(gl: object) {
  const count = { put: 0, swapped: 0 };
  const on = new Map<string, (e: unknown) => void>();
  const canvas = { width: 0, height: 0, clientWidth: 0, clientHeight: 0,
    getContext: () => ({ putImageData: () => { count.put++; },
      clearRect: () => {}, drawImage: () => {} }),
    replaceWith: () => { count.swapped++; } };
  const work = { width: 0, height: 0, getContext: () => gl,
    addEventListener: (t: string, f: (e: unknown) => void) => on.set(t, f),
    removeEventListener: () => {} };
  vi.stubGlobal("document", { createElement: () => work });
  vi.stubGlobal("ImageData", class { constructor() {} });
  return { canvas, on, count };
}
const image = { width: 2, height: 2, data: new Float32Array(16) };
const depth = { width: 2, height: 2, data: new Float32Array(4) };

describe("relight with a shader that will not build", () => {
  it("draws the photo on the caller's own canvas", () => {
    let lost = 0;
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => k === "getShaderParameter" ? false
        : k === "getExtension" ? { loseContext: () => { lost++; } } : {} });
    const { canvas, count } = rig(gl);
    const r = mountRelight(canvas as never, image as never,
      depth as never, { lights: [] } as never);
    expect(r.mode).toBe("still");
    expect([count.put, count.swapped, lost]).toEqual([1, 0, 1]);
  });
});

describe("relight whose context is taken away", () => {
  it("shows the flat photo on the same canvas and draws no more", () => {
    let draws = 0;
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => {
        if (k === "drawArrays") draws++;
        if (k === "getExtension") return { loseContext: () => {} };
        return k.startsWith("get") ? true : {};
      } });
    const { canvas, on, count } = rig(gl);
    const r = mountRelight(canvas as never, image as never,
      depth as never, { lights: [] } as never);
    on.get("webglcontextlost")!({ preventDefault: () => {} });
    const before = draws;
    r.setPointer({ x: 1, y: 1 });
    expect(r.mode).toBe("still");
    expect([count.put, count.swapped, draws - before]).toEqual([1, 0, 0]);
  });
});
