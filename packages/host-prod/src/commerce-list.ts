// The client's own list of bookings and orders, and their acts on them.
import { storedBookings } from "@payroll/marketing-site-booking";
import type { ProdHost } from "./build";
import { cancelOrAsk } from "./calendar-sync";
import { bookingOf } from "./commerce-booking";
import { readSettings } from "./commerce-settings";
import { ordersOf } from "./commerce-shop";

const DAY = 86_400_000;

/** Bookings from yesterday on, and orders newest first. */
export async function ownerLists(h: ProdHost, client: string) {
  const bookings = (await storedBookings(h.ports.store, client).all())
    .filter((b) => b.end > h.time.ms() - DAY)
    .sort((a, b) => a.start - b.start);
  const orders = (await ordersOf(h, client).all())
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
  return { bookings, orders };
}

export async function cancelBooking(h: ProdHost, client: string,
  id: string) {
  const s = await readSettings(h, client);
  if (!s?.booking) return { ok: false as const, code: "unknown" };
  const svc = bookingOf(h, client, s);
  const b = (await svc.all()).find((x) => x.id === id);
  if (!b) return { ok: false as const, code: "unknown" };
  const done = await cancelOrAsk(h, client, svc, b.token);
  return done === "cancelled" || done === "asked"
    ? { ok: true as const, state: done }
    : { ok: false as const, code: done };
}
