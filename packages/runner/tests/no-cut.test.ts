// A run is not ended because it ran long or took many turns: the turn
// and time figures are what a run is expected to take. Passing one is
// noted on its record. Only a call with no sign of life is given up on.
import { afterEach, describe, expect, it, vi } from "vitest";
import { QUIET_SECONDS } from "../src/quiet";
import { END, TASK, fakeHost, make, scripted } from "./kit";

const small = { maxTurns: 2, maxSeconds: 1, maxCostMicros: 1_000_000 };
const turn = (turns: number) => ({ kind: "turn" as const, turns,
  costMicros: 0, usage: END.usage });

afterEach(() => vi.useRealTimers());

async function run(s: ReturnType<typeof scripted>, ms = 0) {
  const { runner, events } = make(s, small);
  const going = runner.run(TASK.client, { task: TASK,
    tools: fakeHost().host });
  if (ms) await vi.advanceTimersByTimeAsync(ms);
  const r = await going;
  const end = events.find((e) => e.kind === "end");
  return { r, end: end?.kind === "end" ? end : undefined };
}

describe("a run past its expected figures", () => {
  it("is not stopped for its turns or seconds, and says so", async () => {
    vi.useFakeTimers();
    let stopped = true;
    const s = scripted(async (req) => {
      for (let n = 1; n <= 9; n++) {
        await new Promise((ok) => setTimeout(ok, 60_000));
        req.emit(turn(n));
      }
      stopped = req.signal.aborted;
      return { turns: 9 };
    });
    const { r, end } = await run(s, 9 * 60_000);
    expect(stopped).toBe(false);
    expect(r.ok && r.run.state).toBe("done");
    expect(end?.long).toBe("past 2 turns and 1 seconds");
  });
  it("is left alone while a tool of its own is at work", async () => {
    vi.useFakeTimers();
    let stopped = true;
    const s = scripted(async (req) => {
      await req.dispatch("platform_read", {});
      stopped = req.signal.aborted;
    });
    const { runner } = make(s, small);
    const host = fakeHost().host;
    const going = runner.run(TASK.client, { task: TASK, tools: {
      ...host, call: async (...a: Parameters<typeof host.call>) => {
        await new Promise((ok) =>
          setTimeout(ok, 2 * QUIET_SECONDS * 1000));
        return host.call(...a);
      } } });
    await vi.advanceTimersByTimeAsync(2 * QUIET_SECONDS * 1000);
    await going;
    expect(stopped).toBe(false);
  });
  it("gives up on a call with no sign of life", async () => {
    vi.useFakeTimers();
    const s = scripted((req) => new Promise((ok) => {
      req.signal.addEventListener("abort",
        () => ok({ reason: "aborted" }));
    }));
    const { r } = await run(s, QUIET_SECONDS * 1000);
    expect(r.ok && r.run.errorData)
      .toBe(`no sign of life for ${QUIET_SECONDS} seconds`);
  });
});
