import { describe, expect, it } from "vitest";
import {
  marketingCreateOrderIn, marketingScopeOf, type MarketingStore,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

const OP = "operator-own", C = "dune-bakery", D = "old-client";
const w = { signer: { userId: "u-1", name: "Sam Owner",
  role: "client-owner" as const }, now: "2026-12-16T09:00:00.000Z" };

const HASH = "c".repeat(64);
const bought = (state: string) => !["estimated"].includes(state);

/** A valid order of a client, in a state (charge and terms where the
 * state needs them). */
const order = (client: string, n: number, route: string, state: string) => ({
  id: uid(n), client, route, state, inquiry: "brief-1", roundsUsed: 0,
  changes: [], openedAt: w.now,
  estimate: { sheetDate: "2026-12-11", rateDate: "2026-12-16",
    price: "230.00", roundsSold: 1, roundsPrice: "30.00",
    lines: [{ label: "pages", count: 3 }] },
  ...(bought(state) ? { charge: uid(n + 50), paidAt: w.now,
    terms: { version: "svc-1", wordingHash: HASH, by: w.signer,
      at: w.now } } : {}) }) as Record<string, unknown>;

async function folder(s: MarketingStore, client: string, n: number) {
  await s.create(OP, "client-number", { client: OP, n, owner: client,
    at: w.now });
  await s.create(client, "client-file", { client,
    number: `C-${String(n).padStart(4, "0")}`, strict: false,
    createdAt: w.now });
}

const make = (s: MarketingStore, o: object) =>
  s.transaction((o as { client: string }).client,
    (tx) => marketingCreateOrderIn(tx, o as never, w));

/** An order opens its job; a purchase is the fact the scope reads. */
export function billingJobsContract(make0: () => Promise<MarketingStore>) {
  describe("order and job contract", () => {
    it("opens one job with the order, once, on a retry too", async () => {
      const s = await make0();
      await folder(s, C, 42);
      const o = order(C, 1, "website", "estimated");
      const a: any = await make(s, o);
      expect(a.order).toMatchObject({ jobNumber: "C-0042-J001",
        title: "Website" });
      const b: any = await make(s, o);
      expect(b.order.jobNumber).toBe("C-0042-J001");
      const jobs: any = await s.list(C, "job");
      expect(jobs.records).toHaveLength(1);
      expect(jobs.records[0].record).toMatchObject({ order: uid(1),
        kind: "website" });
      const got: any = await s.get(C, "service-order", uid(1));
      expect(got.record.jobNumber).toBe("C-0042-J001");
      const c: any = await make(s, { ...o, id: uid(2), route: "logo" });
      expect(c.order.jobNumber).toBe("C-0042-J002");
    });
    it("a client from before folders gets its order, no job",
      async () => {
        const s = await make0();
        const o = order(D, 3, "logo", "estimated");
        const a: any = await make(s, o);
        expect(a.ok).toBe(true);
        expect(a.order.jobNumber).toBeUndefined();
        expect(((await s.list(D, "job")) as any).records).toHaveLength(0);
      });
    it("a failed write leaves no job behind", async () => {
      const s = await make0();
      await folder(s, C, 42);
      const bad = { ...order(C, 4, "logo", "estimated"), route: "nope" };
      expect(await make(s, bad)).toMatchObject({ ok: false });
      expect(((await s.list(C, "job")) as any).records).toHaveLength(0);
    });
    it("website is in scope only when a website is bought", async () => {
      const s = await make0();
      await s.create(C, "content-choice", fx("content-choice", C));
      await s.create(C, "period-budget", fx("period-budget", C));
      const scope = async () => (await marketingScopeOf(s, C, "2026-12",
        "unknown") as any).inScope as string[];
      expect(await scope()).not.toContain("website");
      for (const [n, route, state] of [[5, "website", "estimated"],
        [6, "logo", "paid"], [7, "website", "refunded"]] as const) {
        await s.create(C, "service-order", order(C, n, route, state));
      }
      expect(await scope()).not.toContain("website");
      const paid: any = await s.get(C, "service-order", uid(5));
      await s.replace(C, "service-order", order(C, 5, "website", "paid"),
        paid.version);
      expect(await scope()).toContain("website");
    });
  });
}
