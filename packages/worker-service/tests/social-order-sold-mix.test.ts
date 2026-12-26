// Delivery is held only against a mix that was sold (LEDGER 5dj). An
// order with no package mix still gets an even share of forms to make
// by; that share is nobody's purchase and holds nothing.
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";

async function delivered(sold: boolean) {
  const s = stub();
  // the kit fills in the posts bought; take it out for the unsold order
  if (sold) s.facts.perPeriod = { static: 1, carousel: 1, motion: 1 };
  else delete s.facts.perPeriod;
  const r = rig(s);
  await r.tick();
  for (const id of ["p1", "p2", "p3"]) {
    act(s, { kind: "approve", piece: id });
  }
  await r.tick();
  await r.tick();
  return s.calls.deliver;
}

describe("the mix that holds a delivery", () => {
  it("is not the even share of an order sold no mix", async () => {
    expect(await delivered(false)).toBe(1);
  });
  it("is the mix sold: posts alone for a mixed package are held",
    async () => {
      expect(await delivered(true)).toBe(0);
    });
});
