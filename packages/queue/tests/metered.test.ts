import { describe, expect, it } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import type { SessionRequest } from "@payroll/marketing-runner";
import {
  chooseSession, meteredSession, priceTable, API_URL, API_VERSION,
  type MeteredHttp,
} from "../src";

const SECRET = "sk-test-NOT-A-REAL-KEY";

async function rig(sealed = true) {
  const secrets = marketingMemorySecrets();
  const minted = marketingMintCapabilities({}, ["model-key"]);
  if (!minted.ok) throw new Error("mint");
  const cap = minted.capabilities.adapter;
  let ref: string | undefined;
  if (sealed) {
    const sealed1 = await secrets.seal("operator", { purpose:
      "model-key", value: SECRET });
    if (sealed1.ok) ref = sealed1.ref;
  }
  return { secrets, cap, key: { name: "model-key",
    ...(ref ? { ref } : {}) } };
}

function request(over: Partial<SessionRequest> = {}) {
  const events: unknown[] = [];
  const calls: string[] = [];
  const r: SessionRequest = { system: "sys", first: "go",
    model: "claude-fable-5-2", tools: [{ name: "look", description: "d",
      inputSchema: { properties: {} } }], native: ["web_search"],
    limits: { maxTurns: 5, maxSeconds: 60, maxCostMicros: 9e9 },
    signal: new AbortController().signal,
    dispatch: async (n) => { calls.push(n); return { text: "seen",
      images: [] }; },
    emit: (e) => { events.push(e); }, ...over };
  return { r, events, calls };
}

const reply = (j: object, status = 200, headers = {}) => ({ status,
  headers, body: JSON.stringify(j) });
const usage = { input_tokens: 1000, output_tokens: 200,
  cache_creation_input_tokens: 500, cache_read_input_tokens: 4000 };

describe("the metered session", () => {
  it("runs turns, sends the key in a header, caches, and costs",
    async () => {
      const x = await rig();
      const seen: Parameters<MeteredHttp>[0][] = [];
      const answers = [
        reply({ stop_reason: "tool_use", usage, content: [
          { type: "text", text: "looking" },
          { type: "tool_use", id: "t1", name: "look", input: {} }] }),
        reply({ stop_reason: "end_turn", usage, content: [
          { type: "text", text: "done" }] })];
      const s = meteredSession({ ...x, holder: "operator",
        prices: priceTable(), today: () => "2026-12-08",
        http: async (q) => { seen.push(q); return answers.shift()!; } });
      const { r, calls } = request();
      const end = await s.run(r);
      expect(end).toMatchObject({ reason: "finished", turns: 2 });
      expect(calls).toEqual(["look"]);
      expect(seen[0]!.url).toBe(API_URL);
      expect(seen[0]!.url).not.toContain(SECRET);
      expect(seen[0]!.headers["x-api-key"]).toBe(SECRET);
      expect(seen[0]!.headers["anthropic-version"]).toBe(API_VERSION);
      const b = JSON.parse(seen[0]!.body);
      expect(b.system[0].cache_control).toEqual({ type: "ephemeral" });
      expect(b.messages[0].content[0].cache_control)
        .toEqual({ type: "ephemeral" });
      expect(b.tools.map((t: any) => t.name)).toEqual(["look",
        "web_search"]);
      // per turn: 1000*8 + 200*40 + 500*10 + 4000*0.2 micros
      expect(end.costMicros).toBe(2 * (8000 + 8000 + 5000 + 800));
      expect(end.usage).toEqual({ inputTokens: 3000, outputTokens: 400,
        cachedTokens: 8000 });
    });

  it("refuses not-connected with the secret's name, and no key leaks",
    async () => {
      const x = await rig(false);
      const s = meteredSession({ ...x, holder: "operator",
        prices: priceTable(), today: () => "2026-12-08",
        http: async () => { throw new Error("must not be called"); } });
      const end = await s.run(request().r);
      expect(end.reason).toBe("error");
      expect(end.error).toMatch(/not-connected.*model-key/);
    });

  it("waits out a 429, tells the limiter, and ends in the provider's "
    + "words after eight longer waits", async () => {
    const x = await rig();
    const slow: (number | undefined)[] = [], waits: number[] = [];
    const s = meteredSession({ ...x, holder: "operator",
      prices: priceTable(), today: () => "2026-12-08",
      sleep: async (ms) => { waits.push(ms); },
      onSlowDown: (a) => { slow.push(a); },
      http: async () => reply({ type: "error", error: { type:
        `rate_limit_error ${SECRET}`, message: "slow" } }, 429,
      { "retry-after": "7" }) });
    const end = await s.run(request().r);
    expect(waits).toEqual([7000, 7000, 7000, 8000, 16000, 32000,
      60000, 60000]);
    expect(slow).toEqual(Array(9).fill(7));
    expect(end.error).toMatch(/answered 429/);
    expect(end.error).not.toContain(SECRET);
  });

  it("stops on an old price table, and when the gate says so",
    async () => {
      const x = await rig();
      const base = { ...x, holder: "operator", prices: priceTable(),
        http: async () => reply({}) };
      const old = await meteredSession({ ...base,
        today: () => "2027-12-08" }).run(request().r);
      expect(old.error).toMatch(/price table/);
      const gated = await meteredSession({ ...base,
        today: () => "2026-12-08", gate: async () => false })
        .run(request().r);
      expect(gated.error).toMatch(/limit/);
    });

  it("says which way the agents run", async () => {
    const present = { run: async () => { throw new Error("x"); } };
    const cfg = (await rig(false));
    const none = await chooseSession({ ...cfg, holder: "operator",
      prices: priceTable(), today: () => "2026-12-08" }, present as never);
    expect(none.mode).toBe("present");
    expect(none.why).toMatch(/model-key/);
    const yes = await chooseSession({ ...(await rig()), holder: "operator",
      prices: priceTable(), today: () => "2026-12-08" }, present as never);
    expect(yes.mode).toBe("metered");
  });
});
