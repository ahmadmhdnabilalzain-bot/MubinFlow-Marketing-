// LEDGER 5dq, 5dw: the client connects an account after payment. Every
// sign-in page, return address and save asks here before anything is
// sent to a platform or kept.
import { appLine } from "../lib/app-lines";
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

/** What an unpaid client reads where a connect button would be. */
export const afterPayment = (locale: string): string =>
  appLine("app-setup", "afterPayment", locale === "ar" ? "ar" : "en");
