// FIX-SOCIAL-ORDER item 7: the renewal notice reads the owner's inbox
// to see whether it was already sent. When that read fails the notice
// is refused, never sent blind, so a client is not told twice.
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

async function approved() {
  const r = await rig();
  const cardRef = await r.card();
  await r.billing.approvePlan({ session: r.owner, client: r.client,
    id: uid(1), period: "2026-12-01-31d", cardRef,
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  r.host.test.clock.set("2026-12-27T09:00:00.000Z");
  return r;
}
const ask = (r: Awaited<ReturnType<typeof approved>>) =>
  r.billing.renewal({ client: r.client, period: "2026-12-01-31d",
    daysBefore: 5 });
const items = async (r: Awaited<ReturnType<typeof approved>>) =>
  ((await r.host.ports.notify.list(r.client, { kind: "user",
    userId: "u-owner-1", role: "client-owner" })) as any).items
    .filter((x: any) => x.kind === "to-approve");

describe("renewal notice when the inbox cannot be read", () => {
  it("sends nothing, and says why", async () => {
    const r = await approved();
    const real = r.host.ports.notify.list;
    (r.host.ports.notify as any).list = async () => ({ ok: false,
      code: "store-failed", message: "inbox is down" });
    const a: any = await ask(r);
    expect(a.ok).toBe(false);
    (r.host.ports.notify as any).list = real;
    expect(await items(r)).toHaveLength(0);
  });
  it("sends once the inbox reads again, and only once", async () => {
    const r = await approved();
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
