// A call to the provider that says nothing ends the run marked silent: no
// failed try, so the order's clock asks again (tools/lib/seat-silence).
import { afterEach, describe, expect, it } from "vitest";
import { marketingMemorySecrets } from "@payroll/marketing/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import type { SessionRequest } from "@payroll/marketing-runner";
import { useQuietLimit } from "../../../tools/lib/seat-silence.mjs";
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
const request = (): SessionRequest => ({ system: "s", first: "do it",
  model: "claude-sonnet-5-6", tools: [], native: [],
  signal: new AbortController().signal,
  limits: { maxTurns: 10, maxSeconds: 60, maxCostMicros: 1 },
  dispatch: async () => ({ text: "", images: [] }), emit: () => {} });

afterEach(() => useQuietLimit());

describe("a call that says nothing", () => {
  it("is silence, not a failed try", async () => {
    useQuietLimit(20);
    const http: MeteredHttp = (r) => new Promise((_, no) =>
      r.signal.addEventListener("abort", () => no(new Error("aborted"))));
    const end = await meteredSession({ ...await conf(), http })
      .run(request());
    expect(end).toMatchObject({ reason: "error", silent: true });
  });
  it("leaves a broken connection unmarked", async () => {
    const http: MeteredHttp = async () => {
      throw new Error("connection reset");
    };
    const end = await meteredSession({ ...await conf(), http })
      .run(request());
    expect(end.reason).toBe("error");
    expect(end.silent).toBeUndefined();
  });
});
