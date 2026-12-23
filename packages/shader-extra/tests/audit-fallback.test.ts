// An extra shader the GPU will not build, or a context the browser takes
// away, leaves the gradient.
import { describe, expect, it, vi } from "vitest";
import { EXTRA_SHADERS } from "../src/index";
import { extraMountShader } from "../src/mount";

function rig(compiles: boolean) {
  const on = new Map<string, (e: unknown) => void>();
  const gl = new Proxy({} as Record<string, unknown>, {
    get: (_t, k: string) => () => k === "getShaderParameter" ? compiles
      : k === "getProgramParameter" ? true : {} });
  const canvas = { style: {} as Record<string, string>, width: 0,
    height: 0, clientWidth: 4, clientHeight: 4, getContext: () => gl,
    addEventListener: (t: string, f: (e: unknown) => void) => on.set(t, f),
    removeEventListener: () => {} };
  return { canvas, on };
}
const id = EXTRA_SHADERS[0]!.id;
const hints = { hardwareConcurrency: 8, reducedMotion: false };

describe("extra shader fallbacks", () => {
  it("shows the gradient when the shader will not build", () => {
    const { canvas } = rig(false);
    const m = extraMountShader(canvas as never, id, { hints });
    expect(m.mode).toBe("gradient");
    expect(m.reason).toBe("shader-failed");
  });
  it("shows the gradient when the context is lost", () => {
    vi.stubGlobal("document", { addEventListener: () => {},
      removeEventListener: () => {} });
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const { canvas, on } = rig(true);
    const m = extraMountShader(canvas as never, id, { hints });
    on.get("webglcontextlost")!({ preventDefault: () => {} });
    expect(m.reason).toBe("context-lost");
    expect(canvas.style["background"]).toContain("gradient");
    vi.unstubAllGlobals();
  });
  it("draws nothing while it is scrolled away", () => {
    let seen: (e: unknown[]) => void = () => {};
    const queued = new Set<number>();
    let next = 0;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(f: (e: unknown[]) => void) { seen = f; }
      observe() {} disconnect() {}
    });
    vi.stubGlobal("document", { addEventListener: () => {},
      removeEventListener: () => {} });
    vi.stubGlobal("requestAnimationFrame", () => {
      queued.add(++next); return next;
    });
    vi.stubGlobal("cancelAnimationFrame",
      (n: number) => { queued.delete(n); });
    const { canvas } = rig(true);
    const m = extraMountShader(canvas as never, id, { hints });
    seen([{ isIntersecting: false }]);
    expect(queued.size).toBe(0);
    seen([{ isIntersecting: true }]);
    expect(queued.size).toBe(1);
    m.dispose();
    vi.unstubAllGlobals();
  });
  it("goes still when reduced motion is asked for while it runs", () => {
    let turn: () => void = () => {};
    const media = { matches: false, removeEventListener: () => {},
      addEventListener: (_t: string, f: () => void) => { turn = f; } };
    const queued = new Set<number>();
    vi.stubGlobal("matchMedia", () => media);
    vi.stubGlobal("document", { addEventListener: () => {},
      removeEventListener: () => {} });
    vi.stubGlobal("requestAnimationFrame",
      () => { queued.add(1); return 1; });
    vi.stubGlobal("cancelAnimationFrame",
      (n: number) => { queued.delete(n); });
    const { canvas } = rig(true);
    const m = extraMountShader(canvas as never, id,
      { hints: { hardwareConcurrency: 8 } });
    media.matches = true;
    turn();
    expect(m.mode).toBe("still");
    expect(m.reason).toBe("reduced-motion");
    expect(queued.size).toBe(0);
    m.dispose();
    vi.unstubAllGlobals();
  });
});
