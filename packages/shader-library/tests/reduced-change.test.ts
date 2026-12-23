// A reduced-motion request made while a shader runs stills it.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMountShader } from "../src/runtime";
import { MARKETING_SHADERS } from "../src/shaders";

afterEach(() => vi.unstubAllGlobals());

describe("the library runtime", () => {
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
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => k.startsWith("get") ? true : {} });
    const canvas = { style: {}, width: 0, height: 0, clientWidth: 4,
      clientHeight: 4, parentElement: null, getContext: () => gl,
      addEventListener: () => {}, removeEventListener: () => {} };
    const m = marketingMountShader(canvas as never,
      MARKETING_SHADERS[0]!.id, { hints: { hardwareConcurrency: 8 } });
    media.matches = true;
    turn();
    expect(m.mode).toBe("still");
    expect(queued.size).toBe(0);
    m.dispose();
  });
});
