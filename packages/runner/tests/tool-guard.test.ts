// A tool of our own that says nothing is given up by the run, never sent
// a second time: asking again waits for the call already made.
import { afterEach, describe, expect, it, vi } from "vitest";
import { QUIET_SECONDS, toolGuard } from "../src/quiet";

afterEach(() => vi.useRealTimers());
const limits = { maxSeconds: 60 };

describe("a tool with no sign of life", () => {
  it("is given up with a word to the model, and runs once", async () => {
    vi.useFakeTimers();
    let ran = 0;
    let finish!: (v: { text: string; images: [] }) => void;
    const call = toolGuard(() => {
      ran += 1;
      return new Promise((ok) => { finish = ok; });
    }, limits);
    const first = call("render", { id: 1 });
    await vi.advanceTimersByTimeAsync(QUIET_SECONDS * 1000);
    expect((await first).text).toContain("no sign of life");
    const again = call("render", { id: 1 });
    finish({ text: "made", images: [] });
    expect((await again).text).toBe("made");
    expect(ran).toBe(1);
  });
  it("leaves a call that answers in time alone", async () => {
    const call = toolGuard(async (n) => ({ text: n, images: [] }), limits);
    expect((await call("read", {})).text).toBe("read");
    expect((await call("read", {})).text).toBe("read");
  });
});
