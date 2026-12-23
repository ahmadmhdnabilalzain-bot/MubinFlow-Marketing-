// The feedback loop gives its WebGL context back when disposed.
import { describe, expect, it } from "vitest";
import { mountFeedback } from "../src/mount";

describe("feedback dispose", () => {
  it("lets the context go once, and draws nothing after", () => {
    let lost = 0, draws = 0;
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_t, k: string) => () => {
        if (k === "drawArrays") draws++;
        if (k === "getExtension")
          return { loseContext: () => { lost++; } };
        return k.startsWith("get") ? true : {};
      } });
    const canvas = { width: 0, height: 0, getContext: () => gl };
    const fb = mountFeedback(canvas as never, { width: 8, height: 8 });
    expect(fb.mode).toBe("webgl");
    fb.dispose(); fb.dispose(); fb.step();
    expect(lost).toBe(1);
    expect(draws).toBe(0);
  });
});
