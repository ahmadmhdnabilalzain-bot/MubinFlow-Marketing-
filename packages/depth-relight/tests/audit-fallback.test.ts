// A GPU that will not build the shader still shows the photo.
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountRelight } from "../src/mount";

afterEach(() => vi.unstubAllGlobals());

describe("relight with a shader that will not build", () => {
  it("draws the photo on a canvas that takes its place", () => {
    let put = 0, swapped = 0, lost = 0;
    vi.stubGlobal("ImageData", class { constructor() {} });
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => k === "getShaderParameter" ? false
        : k === "getExtension" ? { loseContext: () => { lost++; } } : {} });
    const next = { width: 0, height: 0, setAttribute: () => {},
      getContext: () => ({ putImageData: () => { put++; } }) };
    vi.stubGlobal("document", { createElement: () => next });
    const canvas = { attributes: [], getContext: () => gl,
      replaceWith: () => { swapped++; } };
    const image = { width: 2, height: 2, data: new Float32Array(16) };
    const r = mountRelight(canvas as never, image as never,
      image as never, { lights: [] } as never);
    expect(r.mode).toBe("still");
    expect([put, swapped, lost]).toEqual([1, 1, 1]);
  });
});

describe("relight whose context is taken away", () => {
  it("shows the flat photo and draws no more", () => {
    let put = 0, draws = 0, swapped = 0;
    const on = new Map<string, (e: unknown) => void>();
    vi.stubGlobal("ImageData", class { constructor() {} });
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => {
        if (k === "drawArrays") draws++;
        if (k === "getExtension") return { loseContext: () => {} };
        return k.startsWith("get") ? true : {};
      } });
    const next = { width: 0, height: 0, setAttribute: () => {},
      getContext: () => ({ putImageData: () => { put++; } }) };
    vi.stubGlobal("document", { createElement: () => next });
    const canvas = { attributes: [], width: 0, height: 0,
      clientWidth: 0, clientHeight: 0, getContext: () => gl,
      replaceWith: () => { swapped++; },
      addEventListener: (t: string, f: (e: unknown) => void) => on.set(t, f),
      removeEventListener: () => {} };
    const image = { width: 2, height: 2, data: new Float32Array(16) };
    const r = mountRelight(canvas as never, image as never,
      { width: 2, height: 2, data: new Float32Array(4) } as never,
      { lights: [] } as never);
    on.get("webglcontextlost")!({ preventDefault: () => {} });
    const before = draws;
    r.setPointer({ x: 1, y: 1 });
    expect(r.mode).toBe("still");
    expect([put, swapped, draws - before]).toEqual([1, 1, 0]);
  });
});
