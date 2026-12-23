// A GPU engine that cannot be built gives its context back before the
// canvas is swapped for the CPU one.
import { afterEach, describe, expect, it, vi } from "vitest";
import { mountFeedback } from "../src/mount";

afterEach(() => vi.unstubAllGlobals());

describe("a feedback shader that will not build", () => {
  it("lets the context go and draws on the CPU", () => {
    let lost = 0;
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => {
        if (k === "getExtension")
          return { loseContext: () => { lost++; } };
        if (k === "getShaderParameter") return false;
        return k.startsWith("get") ? true : {};
      } });
    const other = { width: 0, height: 0 };
    vi.stubGlobal("document", { createElement: () => other });
    const canvas = { width: 0, height: 0, replaceWith: () => {},
      getContext: (t: string) => t === "2d" ? null : gl };
    const fb = mountFeedback(canvas as never, { width: 8, height: 8 });
    expect(fb.mode).toBe("cpu");
    expect(lost).toBe(1);
  });
});
