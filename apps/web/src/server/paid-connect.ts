// LEDGER 5dq, 5dw: the client connects an account after payment. Every
// sign-in page, return address and save asks here before anything is
// sent to a platform or kept.
import { appLine } from "../lib/app-lines";
import { moneyOf, type OrderView } from "./data/mine-money";
import type { Seat } from "./seat";

/** The advertising accounts, and the ads connector's return (zernio). */
const ADVERTISING = ["google-ads", "tiktok-ads", "zernio"];

/** A paid-social job, or a tier that sells boosting. */
const advertises = (o: OrderView) => o.service === "paid-social"
  || o.lines?.some((l) => l.kind === "boosting") === true;

/** Whether this client may connect: the named order is paid; with no
 * order named, any paid order of theirs, and for an advertising account
 * a paid order that advertises. */
export async function mayConnect(seat: Seat & { client: string },
  order?: string, platform = ""): Promise<boolean> {
  const m = await moneyOf(seat, seat.client);
  return m.ok && m.value.orders.some((o) => o.state === "paid"
    && (order !== undefined ? o.id === order
      : !ADVERTISING.includes(platform) || advertises(o)));
}

/** What an unpaid client reads where a connect button would be. */
export const afterPayment = (locale: string): string =>
  appLine("app-setup", "afterPayment", locale === "ar" ? "ar" : "en");
