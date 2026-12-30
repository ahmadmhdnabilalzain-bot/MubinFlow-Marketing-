// A seat that gives no answer, or refuses our key, is no run of an agent:
// the runner keeps the trail and hands the fault on, unwrapped to none.
import { describe, expect, it } from "vitest";
import { TASK, fakeHost, make, scripted } from "./kit";
import { isSilence } from "../../../tools/lib/seat-silence.mjs";

const run = async (end: object) => {
  const { runner, events } = make(scripted(async () => ({
    reason: "error" as const, error: "the seat gave no answer", ...end })));
  const r = await runner.run(TASK.client,
    { task: TASK, tools: fakeHost().host });
  return { r, events };
};
const cause = (r: object) => (r as { cause?: { account?: boolean } }).cause;

describe("a seat that was not reached", () => {
  it("is no run: silence goes on as silence", async () => {
    const { r, events } = await run({ silent: true });
    expect(r.ok).toBe(false);
    expect(isSilence(r)).toBe(true);
    expect(events.at(-1)).toMatchObject({ kind: "end" });
  });
  it("is no run: a refused key goes on as ours", async () => {
    const { r } = await run({ account: true });
    expect(r.ok).toBe(false);
    expect(cause(r)?.account).toBe(true);
  });
  it("any other error is still a failed run", async () => {
    const { r } = await run({});
    expect(r.ok && r.run.state).toBe("failed");
  });
});
