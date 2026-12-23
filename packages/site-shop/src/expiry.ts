// An unpaid online order holds its stock for thirty minutes from when it
// was placed, then lets it go. A payment that comes after that is given
// back (orders.ts). An order to be paid on delivery is not released.
import { confirmPayment, releaseStock, type OrderStore } from "./orders";
import type { PayDoor } from "./payment";
import type { Order } from "./types";

export const HOLD_MIN = 30;
/** How long a released order's page is still asked about money. */
const LATE_MS = 48 * 3_600_000;

const age = (o: Order, now: string): number =>
  Date.parse(now) - Date.parse(o.placedAt);

/** The door is asked first: money that already came keeps the order.
 * A door that does not answer leaves the stock held for next time. */
async function expire(
  store: OrderStore, door: PayDoor | undefined, o: Order, now: string,
): Promise<void> {
  if (o.payRef) {
    if (!door) return;
    const r = await confirmPayment(store, door, o.id, now);
    if (!r.ok || r.value.state !== "awaiting-payment") return;
  }
  await store.update(o.id, (x) => x.state === "awaiting-payment"
    && x.payRef === o.payRef ? { ...x, state: "cancelled" } : null);
}

/** One sweep of a client's orders. */
export async function expireOrders(
  store: OrderStore, door: PayDoor | undefined, now: string,
): Promise<void> {
  for (const o of await store.all()) {
    if (o.payment === "on-delivery") {
      await releaseStock(store, o.id);
      continue;
    }
    if (o.state === "awaiting-payment" && age(o, now) >= HOLD_MIN * 60_000) {
      await expire(store, door, o, now);
    } else if (o.state === "cancelled" && o.payRef && door
      && age(o, now) < LATE_MS) {
      await confirmPayment(store, door, o.id, now);
    } else if (o.state === "awaiting-payment" && o.payRef && door) {
      await confirmPayment(store, door, o.id, now);
    }
    await releaseStock(store, o.id);
  }
}
