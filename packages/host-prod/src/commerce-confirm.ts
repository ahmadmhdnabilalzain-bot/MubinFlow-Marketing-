// A new order or booking is held for a day. The link in the mail or the
// client's own word confirms it; without either it lapses.
import { storedBookings } from "@payroll/marketing-site-booking";
import type { ProdHost } from "./build";
import { bookingOf, tellBooking } from "./commerce-booking";
import { tellCancelled } from "./commerce-order-mail";
import type { Saved } from "./commerce-settings";
import { releaseStock, storedOrders } from "@payroll/marketing-site-shop";

export const LAPSE_MS = 24 * 3_600_000;
export type Kind = "order" | "booking";

/** `key` is what the mail carried; the client's own word needs none.
 * "waiting": confirmed by them, but their time is not yet certain. */
async function confirm(h: ProdHost, client: string, kind: Kind,
  id: string, key: string | null): Promise<boolean | "waiting"> {
  const at = h.time.iso();
  if (kind === "order") {
    return !!await storedOrders(h.ports.store, client).update(id, (o) =>
      o.state !== "cancelled" && (key === null || o.confirmKey === key)
        ? { ...o, confirmedAt: o.confirmedAt ?? at } : null);
  }
  const store = storedBookings(h.ports.store, client);
  const b = (await store.all()).find((x) => x.id === id);
  if (!b || b.status === "cancelled"
    || (key !== null && b.confirmKey !== key)) return false;
  // the client's own word on an overlapped booking keeps it
  const keep = key === null && b.overlap ? { keepAnyway: true } : {};
  const done = b.confirmedAt && !("keepAnyway" in keep)
    || await store.swap({ ...b, ...keep,
      confirmedAt: b.confirmedAt ?? at }, b);
  return !done ? false : b.status === "held" ? "waiting" : true;
}

export const confirmByLink = (h: ProdHost, client: string, kind: Kind,
  id: string, key: string) => confirm(h, client, kind, id, key);
export const confirmByOwner = (h: ProdHost, client: string, kind: Kind,
  id: string) => confirm(h, client, kind, id, null);

/** Lets go of what nobody confirmed in a day. */
export async function lapse(h: ProdHost, client: string, s: Saved) {
  const now = h.time.ms();
  if (s.shop) {
    const store = storedOrders(h.ports.store, client);
    for (const o of await store.all()) {
      if (o.payment !== "on-delivery" || o.confirmedAt
        || now - Date.parse(o.placedAt) < LAPSE_MS) continue;
      const gone = await store.update(o.id, (x) =>
        x.state === "awaiting-payment" && !x.confirmedAt
          ? { ...x, state: "cancelled", cancelledBy: "lapsed" } : null);
      if (!gone) continue;
      await releaseStock(store, o.id);
      await tellCancelled(h, client, gone);
    }
  }
  if (!s.booking) return;
  const svc = bookingOf(h, client, s);
  for (const b of await svc.all()) {
    if (b.status === "cancelled" || b.confirmedAt
      || b.madeAt === undefined || now - b.madeAt < LAPSE_MS) continue;
    const r = await svc.cancel(b.token);
    if (r.ok) await tellBooking(h, client, "cancelled", r.booking, null);
  }
}
