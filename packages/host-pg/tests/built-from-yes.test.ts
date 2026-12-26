// A paid order's documents cite the one client-brief the client said
// yes to: its approval proof holds the hash of the order's briefYes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import {
  marketingMemoryStore, type MarketingStore,
} from "../../marketing/src/marketing";
import { freshHost } from "./kit";

const marketingFixtureOrder = JSON.parse(readFileSync(new URL(
  "../../contract/tests/fixtures/marketing-product/signup-order.json",
  import.meta.url), "utf8")) as object;
const OWN = "operator-own";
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
/** The signup order that keeps the yes (one per order, so a later
 * order takes nothing from this one). */
const signup = (id: string, client: string, hash?: string) => ({
  ...marketingFixtureOrder, id, client,
  ...(hash ? { briefYes: { at: "2026-12-06T09:00:00Z", by: "Sam",
    hash } } : {}) }) as never;

const STORES: [string, () => Promise<MarketingStore>][] = [
  ["memory", async () => marketingMemoryStore()],
  ["postgres", async () => (await freshHost()).host.ports.store],
];
const said = (w: { ok: boolean; message?: string }) =>
  (w.ok ? "kept" : w.message);
const WRONG = new RegExp("client-brief v1, which is not the brief the "
  + "client said yes to.*Never leave a source out");

const as = (d: never, client: string) => { const x = d as {
  client: string; envelope: { client: string } };
  return { ...x, client, envelope: { ...x.envelope, client } } as never; };

/** `client` with one job; `order` when the job is a paid order. */
async function world(make: () => Promise<MarketingStore>,
  order: string | undefined, yes?: string, forOrder = ORDER,
  client = C, kind = "website") {
  const s = await make();
  const put = async (c: string, r: never) => expect(
    said(await s.create(client, c as never, r)), c).toBe("kept");
  await put("client-file", { client, number: "C-0001", strict: false,
    createdAt: AT } as never);
  await put("job", { client, number: JOB, n: 1, kind,
    title: "Website", openedBy: { kind: "client", id: "sam" },
    openedAt: AT, ...(order ? { order } : {}) } as never);
  if (yes) await put("signup-order", signup(forOrder, client, yes));
  return { s, put, cite: async () =>
    said(await s.create(client, "document", as(citing(), client))) };
}

describe.each(STORES)("the cited brief in the %s store", (_n, make) => {
  it("is kept when its hash is the one the client said yes to", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("document", brief(HASH));
    expect(await w.cite()).toBe("kept");
  });
  it("a key already taken answers exists, not the citation", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("document", brief(HASH));
    expect(await w.cite()).toBe("kept");
    const again = await w.s.create(C, "document", { ...citing() as object,
      envelope: { ...(citing() as { envelope: object }).envelope,
        builtFrom: [{ artifact: "research-dossier", version: 9 }] } });
    expect(again.ok ? "kept" : again.code).toBe("exists");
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
  it.each(["website", "logo-identity", "organic-social",
    "search-optimisation", "paid-social"])(
    "is refused for a client's %s job with no order", async (kind) => {
      const w = await world(make, undefined, undefined, ORDER, C, kind);
      await w.put("document", brief(HASH));
      expect(await w.cite()).toMatch(new RegExp(`client-brief v1, and ${
        JOB} is a ${kind} job with no order.*Never leave a source out`));
    });
  it("passes our own internal job (client operator-own)", async () => {
    const w = await world(make, undefined, undefined, ORDER, OWN);
    await w.put("document", as(brief(), OWN));
    expect(await w.cite()).toBe("kept");
  });
  it("keeps the first order's yes after a second order's", async () => {
    const w = await world(make, ORDER, HASH);
    await w.put("signup-order", signup("order-2", C, "b".repeat(64)));
    await w.put("document", brief(HASH));
    expect(await w.cite()).toBe("kept");
  });
});
