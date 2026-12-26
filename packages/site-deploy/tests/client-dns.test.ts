// We never change a client's DNS: they get the files and the guides.
// Only our own site's recorded order may, after the owner's yes.
import { OWN_SITE_ORDER } from "../src/own-site";
import { describe, expect, it } from "vitest";
import { applyPlan, type DnsProvider, type Plan, type Snapshot }
  from "../src";

const touched: string[] = [];
const p = new Proxy({}, { get: (_t, k) => async () => {
  touched.push(String(k));
  return [];
} }) as DnsProvider;
const plan: Plan = { zone: "z", base: "b", web: [], mail: [] };
const snap: Snapshot = { zone: "z", hash: "b", takenAt: "t",
  records: [] };
const run = (own?: { order: string; ownerYes: string }) =>
  applyPlan(p, { plan, snap, at: "t", ...(own ? { own } : {}) });

describe("a client's DNS", () => {
  it("is refused, and the provider is never called", async () => {
    for (const own of [undefined,
      { order: "bakery-7", ownerYes: "2026-12-24T00:00:00Z" },
      { order: OWN_SITE_ORDER, ownerYes: " " }]) {
      expect(await run(own)).toMatchObject({ ok: false,
        code: "client-dns", next: "client" });
    }
    expect(touched).toEqual([]);
  });
  it("is open to our own site once the owner has said yes", async () => {
    const got = await run({ order: OWN_SITE_ORDER,
      ownerYes: "2026-12-24T00:00:00Z" });
    expect(got).not.toMatchObject({ code: "client-dns" });
    expect(touched).toContain("list");
  });
});
