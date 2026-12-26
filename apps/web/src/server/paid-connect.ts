// LEDGER 5dq, 5dw: the client connects an account after payment, and
// only where a paid order names that platform for that use. Every
// sign-in page, return address and save asks here before anything is
// sent to a platform or kept.
import { appLine } from "../lib/app-lines";
import { moneyOf } from "./data/mine-money";
import { kit } from "./host";
import { loadServer } from "./load";
import type { Seat } from "./seat";

type Forms = typeof import(
  "../../../../packages/host-prod/src/social-form")
  & typeof import("../../../../packages/host-prod/src/ads-form");
const SOCIAL = "../../../../packages/host-prod/src/social-form.ts";
const ADS = "../../../../packages/host-prod/src/ads-form.ts";

/** The sign-ins for advertising, and the platforms of the ads order's
 * form each serves: YouTube ads are bought on a Google Ads account. */
const ADS_SIGN_INS: Record<string, readonly string[]> = {
  "google-ads": ["ads:google", "ads:youtube"],
  "tiktok-ads": ["ads:tiktok"],
};

type Ask = Seat & { client: string };

/** The platforms a paid content order's form ticks, by name. */
async function posted(client: string, order: string) {
  const m = await loadServer<Forms>(SOCIAL);
  const r = m.socialFormRecords((await kit()).prod);
  const f = r ? await m.readSocialForm(r, client, order) : undefined;
  return f?.platforms.map((p) => p.platform) ?? [];
}

/** The platforms a paid ads order's form ticks, each as `ads:name`,
 * and `ads` itself for the order. */
async function advertised(client: string, order: string) {
  const prod = (await kit()).prod;
  if (!prod) return ["ads"];
  const m = await loadServer<Forms>(ADS);
  const f = await m.adsFormStore(prod.db, prod.time.iso).read(order);
  return ["ads", ...f?.client === client
    ? f.platforms.map((p) => `ads:${p.platform}`) : []];
}

/** What the client's paid orders name, or one order's alone. An order
 * that records no platforms (a tier's) opens nothing: never guessed. */
async function named(seat: Ask, order?: string): Promise<Set<string>> {
  const m = await moneyOf(seat, seat.client);
  const paid = m.ok ? m.value.orders.filter((o) => o.state === "paid"
    && (order === undefined || o.id === order)) : [];
  const all = await Promise.all(paid.map((o) =>
    o.service === "organic-social" ? posted(seat.client, o.id)
      : o.service === "paid-social" ? advertised(seat.client, o.id) : []));
  return new Set(all.flat());
}

const opens = (names: Set<string>, platform: string) =>
  (ADS_SIGN_INS[platform] ?? [platform]).some((p) => names.has(p));

/** Whether this sign-in is open: a posting platform by its name, an
 * advertising one by `google-ads`, `tiktok-ads`, `ads:<platform>`, or
 * `ads` for any paid ads order. */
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

/** What a client reads where a sign-in is not open. */
export const afterPayment = (locale: string): string =>
  appLine("app-setup", "afterPayment", locale === "ar" ? "ar" : "en");
