// A paid order's documents cite the one client-brief the client said
// yes to: its approval proof holds the hash of the order's briefYes.
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import {
  marketingMemoryStore, type MarketingStore,
} from "../../marketing/src/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery", JOB = "C-0001-J001", ORDER = "order-1";
const AT = "2026-12-06T09:00:00Z";
const HASH = "a".repeat(64), OTHER = "b".repeat(64);
const fx = (n: string) =>
  loadFixture(n) as { envelope: object; body: unknown };
const doc = (name: string, more: object = {}, jobNumber = JOB) => ({
  client: C, jobNumber, body: fx(name).body, envelope: {
    ...fx(name).envelope, client: C, version: 1, ...more } }) as never;
const brief = (hash?: string) => doc("client-brief", { builtFrom: [],
  clientApproval: { name: "Sam Owner", role: "owner", date: "2026-12-06",
    proof: hash ? `yes to the brief ${hash}` : "typed yes" } });
const citing = () => ({ period: "2026-12-01-31d", ...doc("competitor-watch",
  { builtFrom: [{ artifact: "client-brief", version: 1 }] }) as object }) as
  never;
const chat = (hash: string, order: string) => ({ client: C, order,
  service: "website", status: "confirmed", scenario: null, turns: [],
  floor: {}, brief: {}, briefVersion: 1, uploads: [], study: null,
  ready: true, startedAt: AT,
  briefYes: { order, at: AT, by: "Sam Owner", hash } }) as never;

const STORES: [string, () => Promise<MarketingStore>][] = [
  ["memory", async () => marketingMemoryStore()],
  ["postgres", async () => (await freshHost()).host.ports.store],
];
const said = (w: { ok: boolean; message?: string }) =>
  (w.ok ? "kept" : w.message);
const WRONG = new RegExp("client-brief v1, which is not the brief the "
  + "client said yes to.*Never leave a source out");

/** A client with one job; `order` when the job is a paid order. */
async function world(make: () => Promise<MarketingStore>,
  order: string | undefined, yes?: string, forOrder = ORDER) {
  const s = await make();
  const put = async (c: string, r: never) => expect(
    said(await s.create(C, c as never, r)), c).toBe("kept");
  await put("client-file", { client: C, number: "C-0001", strict: false,
    createdAt: AT } as never);
  await put("job", { client: C, number: JOB, n: 1, kind: "website",
    title: "Website", openedBy: { kind: "client", id: "sam" },
    openedAt: AT, ...(order ? { order } : {}) } as never);
  if (yes) await put("intake-chat", chat(yes, forOrder));
  return { s, put, cite: async () =>
    said(await s.create(C, "document", citing())) };
}

describe.each(STORES)("the cited brief in the %s store", (_n, make) => {
  it("is kept when its hash is the one the client said yes to", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("document", brief(HASH));
    expect(await w.cite()).toBe("kept");
  });
  it("is refused when the hash differs", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("document", brief(OTHER));
    expect(await w.cite()).toMatch(WRONG);
  });
  it("is refused when the proof holds no hash", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("document", brief());
    expect(await w.cite()).toMatch(WRONG);
  });
  it("is refused when the order has no yes", async () => {
    const w = await world(make, ORDER);
    await w.put("document", brief(HASH));
    expect(await w.cite()).toMatch(WRONG);
  });
  it("is refused when the yes is for another order", async () => {
    const w = await world(make, ORDER, HASH, "order-2");
    await w.put("document", brief(HASH));
    expect(await w.cite()).toMatch(WRONG);
  });
  it("asks nothing of a job that is no order", async () => {
    const w = await world(make, undefined);
    await w.put("document", brief());
    expect(await w.cite()).toBe("kept");
  });
});
