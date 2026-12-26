// The client's yes to the monthly ad budget, on record for an ads order a
// test opens without its chat: a paid order has no budget without it.
import { CLIENT, host } from "./kit";

type H = Awaited<ReturnType<typeof host>>;

export async function agreedYes(h: H, order: string, aed: number,
  client = CLIENT) {
  const at = h.time.iso();
  const adYes = { aed, at, by: client, hash: "a".repeat(64) };
  const had = await h.ports.store.get(client, "signup-order", order);
  const put = had.ok
    ? await h.ports.store.replace(client, "signup-order",
      { ...had.record, adYes }, had.version)
    : await h.ports.store.create(client, "signup-order", { id: order,
      client, period: { start: "2026-12-01", end: "2026-12-30", days: 30 },
      tier: "start",
      service: "paid-social", lines: [{ kind: "service",
        description: "Paid ads", quantity: 1, unitFils: 70000,
        netFils: 70000 }], netFils: 70000, grossFils: 70000,
      state: "paid", paidAt: at, adYes, notices: [], createdAt: at });
  if (!put.ok) throw new Error(put.message);
}
