// The new page is paid and then the old one too: the order goes on, the
// client is told once and so is the team, with both sums.
import { describe, expect, it } from "vitest";
import { heldReasons } from "../src";
import { ordered } from "./page-kit";

const SAID = "We received a second payment for this order. Our team "
  + "will write to you about it.";

async function twice() {
  const p = await ordered("website");
  const old = await p.page();
  p.prices["website"] = 300_000;
  const fresh = await p.page();
  await p.paid(fresh, 300_000);
  await p.paid(old, 250_000);
  await p.paid(old, 250_000, "again");
  return { ...p, old, fresh };
}

describe("a second payment of one order", () => {
  it("leaves the order going and says so once", async () => {
    const p = await twice();
    const o = await p.read();
    expect([o.state, o.session, p.started.length])
      .toEqual(["paid", p.fresh, 1]);
    expect(o.notices.map((n) => n.text).filter((t) => t === SAID))
      .toHaveLength(1);
  });
  it("is put to the team with both sums", async () => {
    const p = await twice();
    const told = p.told.at(-1)!;
    expect(p.told).toHaveLength(1);
    const said = heldReasons(told).join(" ");
    expect(said).toContain("AED 3000.00");
    expect(said).toContain("AED 2500.00");
  });
});
