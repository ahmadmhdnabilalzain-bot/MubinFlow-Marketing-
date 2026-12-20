// A signed-up order of a client, as the ads form's action looks for it.
import type { host } from "../../../packages/host-prod/tests/kit";

export async function openOrder(h: Awaited<ReturnType<typeof host>>,
  client: string, id: string) {
  await h.ports.store.create(client, "signup-order", { id, client,
    period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
    tier: "ads", lines: [{ kind: "service", description: "Ads",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, creditFils: 0, state: "awaiting-payment",
    notices: [], createdAt: "2026-12-07T09:00:00.000Z" });
}
