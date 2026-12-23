import { describe, expect, it } from "vitest";
import { marketingPriceTableOf } from "../src";
import { signedUp, world } from "./kit";

// A client cannot order, and so cannot pay for, a period whose first
// day is already over. "Today" is the UAE's day (UTC+4).
const PRICES = marketingPriceTableOf({ website: "2500.00" });
const at = (w: ReturnType<typeof world>, client: string,
  start: string) => w.flow.choose(client, "standard",
  { start, days: 30 }, "website");

describe("audit-finish: the day a plan starts", () => {
  it("refuses a start before today, takes today and later", async () => {
    const w = world({ prices: PRICES });
    const { client } = await signedUp(w, "website");
    // the clock is 2026-12-07 09:00 UTC, 13:00 in the UAE
    expect(await at(w, client, "2026-12-06"))
      .toMatchObject({ ok: false, code: "past-start" });
    expect((await at(w, client, "2026-12-07")).ok).toBe(true);
    expect((await at(w, client, "2027-01-05")).ok).toBe(true);
  });
});
