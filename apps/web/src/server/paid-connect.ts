// LEDGER 5dq, 5dw: the client connects an account after payment. Every
// sign-in page asks here before anything is sent to a platform.
import { moneyOf } from "./data/mine-money";
import type { Seat } from "./seat";

/** Whether this client may connect: the named order is paid; with no
 * order named, any order of theirs is. */
export async function mayConnect(seat: Seat & { client: string },
  order?: string): Promise<boolean> {
  const m = await moneyOf(seat, seat.client);
  return m.ok && m.value.orders.some((o) => o.state === "paid"
    && (order === undefined || o.id === order));
}
