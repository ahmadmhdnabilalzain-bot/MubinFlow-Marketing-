// A call that goes silent is asked again from the turns already kept:
// what was done and paid is not run a second time.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SessionRequest } from "../src/types";

type Opts = { resume?: string; abortController: AbortController };
const asked: Opts[] = [];
let plan: ((o: Opts) => AsyncGenerator<unknown>)[] = [];
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: ({ options }: { options: Opts }) => {
    asked.push(options);
    return plan[asked.length - 1]!(options);
  } }));
const { sdkSession } = await import("../src/sdk-session");

const init = { type: "system", subtype: "init", session_id: "s-1" };
const turn = (n: number) => ({ type: "assistant", message: { id: `m${n}`,
  usage: { input_tokens: 100, output_tokens: 10 },
  content: [{ type: "text", text: `turn ${n}` }] } });
const result = { type: "result", subtype: "success", num_turns: 1,
  total_cost_usd: 0.1, usage: { input_tokens: 100, output_tokens: 10 } };
/** Says nothing more until it is given up. */
const hang = (o: Opts) => new Promise<never>((_, no) =>
  o.abortController.signal.addEventListener("abort",
    () => no(new Error("aborted"))));

function request(said: string[]): SessionRequest {
  return { system: "s", first: "do it", model: "claude-sonnet-5-6",
    tools: [], native: [], signal: new AbortController().signal,
    limits: { maxTurns: 10, maxSeconds: 60, maxCostMicros: 1 },
    dispatch: async () => ({ text: "", images: [] }),
    emit: (e) => { if (e.kind === "message") said.push(e.text); } };
}
afterEach(() => { vi.useRealTimers(); asked.length = 0; });

describe("a silent model call", () => {
  it("takes the session up again; turns 1 to 3 are paid once",
    async () => {
      vi.useFakeTimers();
      plan = [async function* (o) {
        yield init; yield turn(1); yield turn(2); yield turn(3);
        await hang(o);
      }, async function* () {
        yield turn(4); yield { ...result, total_cost_usd: 0.00045 };
      }];
      const said: string[] = [];
      const run = sdkSession().run(request(said));
      await vi.advanceTimersByTimeAsync(601_000);
      const end = await run;
      expect(asked.map((o) => o.resume)).toEqual([undefined, "s-1"]);
      expect(said).toEqual(["turn 1", "turn 2", "turn 3", "turn 4"]);
      expect(end).toMatchObject({ reason: "finished" });
      expect(end.usage.inputTokens).toBe(400);
      // all four turns priced, not the last connection's total alone:
      // 400 in at USD 3 and 40 out at USD 15 a million
      expect(end.costMicros).toBe(1800);
    });
  it("starts from the beginning only when nothing had come back",
    async () => {
      vi.useFakeTimers();
      plan = [async function* (o) { yield init; await hang(o); },
        async function* () { yield turn(1); yield result; }];
      const run = sdkSession().run(request([]));
      await vi.advanceTimersByTimeAsync(601_000);
      expect((await run).reason).toBe("finished");
      expect(asked.map((o) => o.resume)).toEqual([undefined, undefined]);
    });
});
