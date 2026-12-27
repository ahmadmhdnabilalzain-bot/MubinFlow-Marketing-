// LEDGER 5dq, 5dw: the client connects an account after payment, and
// only where a paid order names that platform for that use. Every
// sign-in page, return address and save asks here before anything is
// sent to a platform or kept.
import { marketingClientArabicLines } from "@payroll/contract";
import { appLine } from "../lib/app-lines";
import { agreedPlatforms } from "./agreed-platforms";
import { moneyOf } from "./data/mine-money";
import type { Seat } from "./seat";

/** The sign-ins for advertising, and the platforms of the ads order's
 * form each serves: YouTube ads are bought on a Google Ads account. */
const ADS_SIGN_INS: Record<string, readonly string[]> = {
  "google-ads": ["ads:google", "ads:youtube"],
  "tiktok-ads": ["ads:tiktok"],
};

type Ask = Seat & { client: string };

/** One paid order's platforms: a content order's by name and `posts`
 * for the order, an ads order's each as `ads:name` and `ads`. */
async function namedBy(client: string, order: string,
  service: string | undefined) {
  if (service !== "organic-social" && service !== "paid-social") return [];
  const all = await agreedPlatforms(client, service, order);
  if (service === "organic-social") {
    return all.length ? ["posts", ...all] : [];
  }
  return all.length ? ["ads", ...all.map((p) => `ads:${p}`)] : [];
}

/** What the client's paid orders name, or one order's alone. An order
 * that records no platforms (a tier's) opens nothing: never guessed. */
async function named(seat: Ask, order?: string): Promise<Set<string>> {
  const m = await moneyOf(seat, seat.client);
  const paid = m.ok ? m.value.orders.filter((o) => o.state === "paid"
    && (order === undefined || o.id === order)) : [];
  const all = await Promise.all(paid.map((o) =>
    namedBy(seat.client, o.id, o.service)));
  return new Set(all.flat());
}

const opens = (names: Set<string>, platform: string) =>
  (ADS_SIGN_INS[platform] ?? [platform]).some((p) => names.has(p));

/** Whether this sign-in is open: a posting platform by its name, an
 * advertising one by `google-ads`, `tiktok-ads`, `ads:<platform>`;
 * `ads` or `posts` for any paid ads or content order. */
export async function mayConnect(seat: Ask, platform: string,
  order?: string): Promise<boolean> {
  return opens(await named(seat, order), platform);
}

/** The same rule over many sign-ins, the orders read once. */
export async function openSignIns(seat: Ask):
Promise<(platform: string) => boolean> {
  const names = await named(seat);
  return (platform) => opens(names, platform);
}

/** What a client reads where a sign-in is not open. Held for the gate
 * (4wa): an Arabic page says nothing, never the English. */
export const afterPayment = (locale: string): string | null => {
  if (locale !== "ar") return appLine("app-setup", "afterPayment", "en");
  return marketingClientArabicLines("app-setup")
    .some((l) => l.id === "afterPayment")
    ? appLine("app-setup", "afterPayment", "ar") : null;
};
