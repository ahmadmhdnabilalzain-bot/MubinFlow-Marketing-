// The client chose another service and the money then lands on the old
// page: it is held, nothing more is asked, and the team hears.
import { describe, expect, it } from "vitest";
import { heldReasons, marketingPriceTableOf } from "../src";
import { ordered, URLS } from "./page-kit";

async function switched() {
  const p = await ordered("website");
  const old = await p.page();
  p.prices["logo-identity"] = marketingPriceTableOf(
    { "logo-identity": "5000.00" })["logo-identity"] as number;
  expect((await p.choose("logo-identity")).ok).toBe(true);
  return { ...p, old };
}

describe("money on the old page after the service changed", () => {
  it("is held, told and never asked for again", async () => {
    const p = await switched();
    expect(await p.paid(p.old, 250_000))
      .toMatchObject({ ok: true, applied: true });
    const o = await p.read();
    expect(o.state).toBe("awaiting-payment");
    expect(o.held).toMatchObject({ session: p.old, amountFils: 250_000,
      missing: false });
    expect(o.differs).toBeUndefined();
    expect(o.notices.filter((n) => n.kind === "held")).toHaveLength(1);
    expect(p.told).toHaveLength(1);
    const said = heldReasons(p.told[0]!).join(" ");
    for (const part of ["website", "logo-identity", "AED 2500.00",
      "AED 5000.00"]) expect(said).toContain(part);
    expect(p.started).toEqual([]);
    for (const r of [await p.w.flow.payState(p.client, p.id),
      await p.w.flow.pay(p.client, p.id, URLS)]) {
      expect(r).toMatchObject({ ok: false, code: "paid-waiting" });
    }
    await p.paid(p.old, 250_000, "again");
    expect(p.told).toHaveLength(1);
  });
  it("closes the new page that is already open", async () => {
    const p = await switched();
    const fresh = await p.page();
    await p.paid(p.old, 250_000);
    expect(p.w.pay.pending.has(fresh)).toBe(false);
    expect((await p.read()).closedPages).toContain(fresh);
  });
});
