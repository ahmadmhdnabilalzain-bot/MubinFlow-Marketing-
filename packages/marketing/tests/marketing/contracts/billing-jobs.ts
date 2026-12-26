import { describe, expect, it } from "vitest";
import {
  marketingScopeOf, type MarketingStore,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

const C = "dune-bakery";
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
    price: "1500.00", roundsSold: 2,
    lines: [{ label: "pages", count: 3 }] },
  ...(bought(state) ? { charge: uid(n + 50), paidAt: w.now,
    terms: { version: "svc-1", wordingHash: HASH, by: w.signer,
      at: w.now } } : {}) }) as Record<string, unknown>;

/** A stored order is still read: a paid website one is in scope. */
export function billingJobsContract(make0: () => Promise<MarketingStore>) {
  describe("stored service orders", () => {
    it("website is in scope only when a website is bought", async () => {
      const s = await make0();
      await s.create(C, "content-choice", fx("content-choice", C));
      await s.create(C, "period-budget", fx("period-budget", C));
      const scope = async () => (await marketingScopeOf(s, C, "2026-12-01-31d",
        "unknown") as any).inScope as string[];
      expect(await scope()).not.toContain("website");
      for (const [n, route, state] of [[5, "website", "estimated"],
        [6, "logo", "paid"], [7, "website", "estimated"]] as const) {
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
