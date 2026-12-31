// The metered session tells the model when a tool of our own says nothing:
// the run goes on, and the tool is called once.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { QUIET_SECONDS } from "../../runner/src/quiet";
import { meteredSession, priceTable, type MeteredHttp } from "../src";

async function conf() {
  const secrets = marketingMemorySecrets();
  const m = marketingMintCapabilities({}, ["model-key"]);
  if (!m.ok) throw new Error("mint");
  const s = await secrets.seal("operator", { purpose: "model-key",
    value: "sk-test-NOT-A-REAL-KEY" });
  return { secrets, cap: m.capabilities.adapter, holder: "operator",
    key: { name: "model-key", ...(s.ok ? { ref: s.ref } : {}) },
    prices: priceTable(), today: () => "2026-12-08" };
}
const reply = (content: unknown[], stop: string) => ({ status: 200,
  headers: {}, body: JSON.stringify({ content, stop_reason: stop,
    usage: { input_tokens: 1, output_tokens: 1 } }) });

afterEach(() => vi.useRealTimers());

describe("a tool of our own that says nothing", () => {
  it("is told to the model, and the run finishes", async () => {
    const asked: string[] = [];
    const http: MeteredHttp = async (r) => {
      asked.push(String(r.body));
      return asked.length === 1
        ? reply([{ type: "tool_use", id: "t1", name: "render", input: {} }],
          "tool_use")
        : reply([{ type: "text", text: "done" }], "end_turn");
    };
    const session = meteredSession({ ...await conf(), http });
    vi.useFakeTimers();
    let ran = 0;
    const going = session.run({ system: "s", first: "do it",
      model: "claude-sonnet-5-6", tools: [], native: [],
      signal: new AbortController().signal,
      limits: { maxTurns: 10, maxSeconds: 60, maxCostMicros: 1 },
      dispatch: () => { ran += 1; return new Promise(() => undefined); },
      emit: () => {} });
    await vi.advanceTimersByTimeAsync(QUIET_SECONDS * 1000);
    expect((await going).reason).toBe("finished");
    expect(asked[1]).toContain("no sign of life");
    expect(ran).toBe(1);
  });
});
