// The intake chat's listing and web search on a real host (LEDGER 5dq):
// made only when their vendor is on and its key stored; spend past the
// line flags the operator and stops nothing. Stand-ins only.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities }
  from "../../marketing/src/marketing/ports/capability";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { hostWebReads } from "../src/web-reads";

const json = (v: unknown) => ({ status: 200, headers: {},
  body: new TextEncoder().encode(JSON.stringify(v)) });

async function rig(on: boolean) {
  const host = marketingMemoryHost();
  const sealed = await host.ports.secrets.seal("operator",
    { purpose: "public-provider", value: "k".repeat(20) });
  const minted = marketingMintCapabilities({}, ["public-provider"]);
  if (!minted.ok) throw new Error(minted.message);
  const calls: string[] = [], put: unknown[] = [];
  const reads = hostWebReads({
    config: { holder: "operator", vendors: {
      publicProvider: { on, keySecret: "p" },
      google: { on, keySecret: "g" } } },
    vault: { has: () => true,
      ref: () => (sealed as { ref: string }).ref },
    ports: { secrets: host.ports.secrets, notify: {
      put: async (client: string, n: unknown) => {
        put.push([client, n]);
        return { ok: true };
      } } },
    cap: { adapter: minted.capabilities.adapter },
    clock: { now: async () => ({ ok: true,
      instant: "2026-12-25T10:00:00.000Z" }) },
    http: { provider: async (q: { url: string }) => {
      calls.push(q.url);
      return json({ success: true, credits_charged: 1, results: [
        { url: "https://dune.example/", title: "Dune Bakery" }] });
    } } } as never);
  return { reads, calls, put };
}

describe("the chat's web reads on a host", () => {
  it("are not there while their vendors are off", async () => {
    const { reads } = await rig(false);
    expect(reads.listing).toBeUndefined();
    expect(reads.searchFor).toBeUndefined();
  });

  it("search for the company, counted, and flag past the line",
    async () => {
      const { reads, calls, put } = await rig(true);
      expect(reads.listing).toBeTypeOf("function");
      const find = reads.searchFor!("demo-bakery");
      // past the USD 2 line: 1,064 searches and more, none refused
      for (let i = 0; i < 1_070; i++) {
        const r = await find("Dune Bakery, Jumeirah (Dubai)");
        if (!r.ok) throw new Error(r.message);
      }
      expect(calls).toHaveLength(1_070);
      expect(calls[0]).toContain("region=AE");
      expect(put).toHaveLength(1);
      expect(JSON.stringify(put[0])).toContain("provider-spend");
    });
});
