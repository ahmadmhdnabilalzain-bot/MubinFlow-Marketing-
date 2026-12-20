import { describe, expect, it } from "vitest";
import { marketingPriceTableOf } from "../src";
import { signedUp, world } from "./kit";

// A job order is for its own price at every step: the lines the client
// sees before the payment ask are the job's one line, not the lines of
// the tier the order was built from.
const PRICES = marketingPriceTableOf({ "logo-identity": "1500.00" });
const pay = (w: ReturnType<typeof world>, c: string, id: string) =>
  w.flow.pay(c, id, { success: "/ok", cancel: "/no" });

describe("a logo order shows the logo price at every step", () => {
  it("is one line of the logo price when chosen, before the ask",
    async () => {
      const w = world({ prices: PRICES });
      const { order } = await signedUp(w, "logo-identity");
      expect(order.lines).toHaveLength(1);
      expect(order.grossFils).toBe(150_000);
      expect(order.netFils).toBe(150_000);
    });
  it("stays the same sum at the payment ask", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "logo-identity");
    w.brief.confirmed = true;
    expect((await pay(w, client, order.id)).ok).toBe(true);
    const kept = await w.book.order(client, order.id);
    expect(kept?.grossFils).toBe(order.grossFils);
    expect(kept?.lines).toEqual(order.lines);
  });
});
