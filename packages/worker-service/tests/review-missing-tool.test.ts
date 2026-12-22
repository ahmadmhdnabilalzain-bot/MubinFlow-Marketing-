import { describe, expect, it } from "vitest";
import { guarded, type OrderKind } from "../src/order-kind";

// A step held for a tool this host lacks is no payment the client owes:
// nothing runs and nothing is queued for the client.
describe("a paid step on a host that lacks a tool", () => {
  it("waits, and the client is told nothing", async () => {
    let ran = 0;
    const kind = { paid: ["build"], ports: {
      maySpend: async () => ({ ok: false,
        reason: "missing-tool: this host lacks camel; the order waits" }),
      run: async () => { ran += 1; return { ok: true }; },
    } } as unknown as OrderKind;
    // any use of the environment (a client message) would throw here
    const env = new Proxy({}, { get: () => {
      throw new Error("the client was told"); } });
    const r = await guarded(env as never, kind, "c", "o", "build",
      "2026-12-22T00:00:00Z");
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(ran).toBe(0);
  });
});
