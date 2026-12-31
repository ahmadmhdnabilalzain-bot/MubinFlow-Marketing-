// The walk puts the client's one yes on the signed-off brief. A read it
// cannot make is told, never taken for "no yes"; an approval the product
// refuses files one team row that says why.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing";
import { marketingBriefYesGiven }
  from "../../../src/marketing/services/orchestrator-brief-yes";

const YES = { at: "2026-12-06T09:00:00Z", by: "u-sam", hash: "a".repeat(64) };
const brief = { record: { jobNumber: "J1", period: "2026-12-01-31d",
  envelope: { artifact: "client-brief", version: 1,
    status: "signed-off" } } };
const view = { client: "c1", today: "2026-12-07" } as never;

/** A real store, with the reads of this story answered by hand. */
function ports(down: string[] = []) {
  const real = marketingMemoryStore() as any;
  const failed = { ok: false, code: "store-failed", message: "disk down" };
  const list = async (c: string, k: string, f?: any) => {
    if (down.includes(k)) return failed;
    if (k === "document") return { ok: true, records: [brief] };
    if (k === "terms") return { ok: true, records: [] };
    return real.list(c, k, f);
  };
  const get = async (c: string, k: string, key: string) => {
    if (down.includes(k)) return failed;
    if (k === "job") return { ok: true, record: { order: "O-1" } };
    if (k === "signup-order") {
      return { ok: true, record: { briefYes: YES } };
    }
    return real.get(c, k, key);
  };
  const store = { ...real, list, get,
    create: real.create.bind(real), replace: real.replace.bind(real),
    transaction: async () => ({ ok: false, code: "not-ready",
      message: "the brief lacks its goal" }) };
  const clock = { now: async () => ({ ok: true,
    instant: "2026-12-07T08:00:00.000Z" }) };
  return { real, p: { store, clock } as never };
}

describe("the yes put on the signed-off brief", () => {
  it.each(["document", "job", "signup-order", "terms"])(
    "a failed read of the %s is told, not taken for no yes", async (k) => {
      await expect(marketingBriefYesGiven(ports([k]).p, view))
        .rejects.toThrow(/disk down/);
    });
  it("a refused approval files one team row with the reason", async () => {
    const w = ports();
    expect(await marketingBriefYesGiven(w.p, view)).toBe(0);
    expect(await marketingBriefYesGiven(w.p, view)).toBe(0);
    const rows = await w.real.list("c1", "alarm");
    expect(rows.records).toHaveLength(1);
    expect(rows.records[0].record.figures)
      .toContain("the brief lacks its goal");
  });
});
