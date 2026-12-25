// A call to the provider that says nothing is asked again with the same
// turns: the run does not start again and no earlier turn is paid twice.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import type { SessionRequest } from "@payroll/marketing-runner";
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
const answer = (content: unknown[], stop: string) => ({ status: 200,
  headers: {}, body: JSON.stringify({ stop_reason: stop, content,
    usage: { input_tokens: 100, output_tokens: 10 } }) });
const use = answer([{ type: "tool_use", id: "t1", name: "look",
  input: {} }], "tool_use");
const done = answer([{ type: "text", text: "done" }], "end_turn");
afterEach(() => vi.useRealTimers());

describe("a silent call to the provider", () => {
  it("is asked again from the turns kept, the tool run once", async () => {
    vi.useFakeTimers();
    const sent: string[] = [];
    let looked = 0;
    const http: MeteredHttp = async (q) => {
      sent.push(q.body);
      if (sent.length === 1) return use;
      if (sent.length === 2) {
        return new Promise((_, no) => q.signal.addEventListener("abort",
          () => no(new Error("aborted"))));
      }
      return done;
    };
    const r: SessionRequest = { system: "s", first: "do it",
      model: "claude-sonnet-5-6", native: [],
      tools: [{ name: "look", description: "d",
        inputSchema: { properties: {} } }],
      limits: { maxTurns: 5, maxSeconds: 60, maxCostMicros: 1 },
      signal: new AbortController().signal, emit: () => {},
      dispatch: async () => { looked += 1;
        return { text: "ok", images: [] }; } };
    const run = meteredSession({ ...await conf(), http }).run(r);
    await vi.advanceTimersByTimeAsync(601_000);
    expect(await run).toMatchObject({ reason: "finished", turns: 2 });
    expect(sent).toHaveLength(3);
    expect(sent[2]).toBe(sent[1]);
    expect(looked).toBe(1);
  });
});
