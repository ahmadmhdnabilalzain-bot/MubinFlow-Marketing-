// The renewal notice (LEDGER 4ez, 4uo) tells whoever paid the month
// that it ends: once, never blind when the inbox cannot be read, and
// not at all when the next month is already paid.
import { describe, expect, it } from "vitest";
import { rig } from "./kit";
import { paidOrder, PERIOD } from "./paid-kit";

async function ending() {
  const r = await rig();
  await paidOrder(r, { by: "u-payer" });
  r.host.test.clock.set("2026-12-27T09:00:00.000Z");
  return r;
}
type Rig = Awaited<ReturnType<typeof ending>>;
const ask = (r: Rig) => r.billing.renewal({ client: r.client,
  period: PERIOD, daysBefore: 5 });
const items = async (r: Rig, userId = "u-payer") =>
  ((await r.host.ports.notify.list(r.client, { kind: "user",
    userId, role: "client-owner" })) as any).items
    .filter((x: any) => x.refersTo[0] === "month-ends");

describe("the renewal notice", () => {
  it("tells the payer the day the month ends, once", async () => {
    const r = await ending();
    expect(await ask(r)).toMatchObject({ ok: true, sent: true });
    expect(await ask(r)).toMatchObject({ ok: true, sent: false });
    const got = await items(r);
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ kind: "to-read", refersTo:
      ["month-ends", "2026-12-31", "renewal-2027-01-01-31d",
        "organic-social"] });
    expect(await items(r, "u-owner-1")).toHaveLength(0);
  });
  it("says nothing when the next month is already paid", async () => {
    const r = await ending();
    await paidOrder(r, { start: "2027-01-01" });
    expect(await ask(r)).toMatchObject({ ok: true, sent: false });
    expect(await items(r)).toHaveLength(0);
  });
});

describe("renewal notice when the inbox cannot be read", () => {
  it("sends nothing, and says why", async () => {
    const r = await ending();
    const real = r.host.ports.notify.list;
    (r.host.ports.notify as any).list = async () => ({ ok: false,
      code: "store-failed", message: "inbox is down" });
    const a: any = await ask(r);
    expect(a.ok).toBe(false);
    (r.host.ports.notify as any).list = real;
    expect(await items(r)).toHaveLength(0);
  });
  it("sends once the inbox reads again, and only once", async () => {
    const r = await ending();
    const real = r.host.ports.notify.list;
    (r.host.ports.notify as any).list = async () => ({ ok: false,
      code: "store-failed", message: "inbox is down" });
    await ask(r);
    (r.host.ports.notify as any).list = real;
    expect(await ask(r)).toMatchObject({ ok: true, sent: true });
    expect(await ask(r)).toMatchObject({ ok: true, sent: false });
    expect(await items(r)).toHaveLength(1);
  });
});
