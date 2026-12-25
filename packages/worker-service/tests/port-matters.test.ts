// A paid order whose job has no port waits with a matter to the team
// that names the port. The client is told nothing.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runJobs, type JobEnv } from "../src/jobs";

const orders = [
  { id: "o-logo", service: "logo-identity", state: "paid" },
  { id: "o-ads", service: "paid-social", state: "awaiting-payment" }];

function env(records: ReturnType<typeof memoryRecords>, ports: object) {
  const yes = async () => ({ ok: true, lease: {} });
  return { records, owner: "o", ports,
    settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
    host: { ports: { store: {
      list: async (_c: string, kind: string) => ({ ok: true, records:
        (kind === "signup-order" ? orders : [])
          .map((record) => ({ record })) }),
      get: async () => ({ ok: false }), acquireRunLease: yes,
      renewRunLease: yes, releaseRunLease: yes } } } } as unknown as JobEnv;
}

const AT = "2026-12-28T06:00:00.000Z";
const KEY = "cafe/no-port/o-logo";
const nothing = { platforms: async () => [], posts: async () => [] };

describe("an order whose job has no port", () => {
  it("waits with a team matter naming the port", async () => {
    const records = memoryRecords();
    const ran = await runJobs(env(records, nothing), "cafe", AT);
    expect(await records.get("senior-queue", KEY)).toMatchObject({
      status: "open", order: "o-logo", kind: "port-missing",
      reasons: ["logo-order cannot run: no logoOrders is joined"] });
    expect(ran).toContainEqual(expect.objectContaining({
      job: "port:o-logo", state: "held" }));
    // an unpaid order waits for its payment, not for us
    expect(await records.get("senior-queue", "cafe/no-port/o-ads"))
      .toBeUndefined();
    expect((await records.list("client-message")).length).toBe(0);
  });
  it("is cleared once the port is joined", async () => {
    const records = memoryRecords();
    await runJobs(env(records, nothing), "cafe", AT);
    await runJobs(env(records, { ...nothing,
      logoOrders: { orders: async () => [] } }), "cafe", AT);
    expect(await records.get("senior-queue", KEY))
      .toMatchObject({ status: "cleared" });
  });
});
