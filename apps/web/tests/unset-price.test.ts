// LEDGER 5ca: while no price is set, no priced view carries a figure to
// the page: each tier is marked unpriced, so it reads "shown before you
// pay" instead of an amount.
import { expect, it } from "vitest";
import { pricedTiers } from "../src/server/money";

const ROW = { tier: "lean", boostingForPeriod: "0.00", services: [],
  plan: [{ platform: "instagram", kind: "image",
    presents: "picture-post", perWeek: 2, priceEach: "8.03" }] };

it("marks every tier unpriced while the real table holds none", () => {
  delete process.env["MARKETING_PRICES_FILE"];
  expect(pricedTiers([ROW])).toMatchObject([{ unpriced: true }]);
});
