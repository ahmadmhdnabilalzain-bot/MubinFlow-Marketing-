// The checks every routed tool passes before money is spent, the same
// ones `prepare.ts` runs for a sheet: a clock that answers, a price
// table within its age limit, the client's setting that lets material
// leave for the provider, and the provider's key opened through the
// Secrets port. A refusal here costs nothing and names no key.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { priceAgeDays, type PriceTable } from "./prices";
import { openKey } from "./keys";
import type { GeneratingMediaOptions, ProviderId } from "./types";

const refuse = (m: string) => marketingRefuse("invalid-input" as const, m);

/** Checks the table's age, the client's leave setting and the key. */
export async function routeGuard(o: GeneratingMediaOptions,
  client: string, provider: ProviderId, table: PriceTable,
  opts: { key?: boolean; free?: boolean } = {}) {
  const now = await o.clock.now();
  if (!now.ok) return refuse("the clock did not answer");
  const age = priceAgeDays(table, now.instant);
  const limit = o.maxPriceAgeDays ?? 45;
  if (age > limit) return refuse(`the ${provider} price table was read `
    + `on ${table.readAt}, ${age} days ago: older than the limit of `
    + `${limit}; read the pages again before a paid call`);
  if (!(await (o.mayLeave?.(client, provider) ?? false))) return refuse(
    "this client's setting does not let material leave for "
    + provider);
  if (opts.free !== true) {
    const pass = o.firstShot.consume(client, { provider });
    if (!pass.ok) return refuse(pass.message);
  }
  if (opts.key === false) return marketingOk({ key: "", at: now.instant });
  const k = await openKey(o.keys, provider);
  if (!k.ok) return marketingRefuse("not-connected" as const, k.message);
  return marketingOk({ key: k.key, at: now.instant });
}

/** Refuses a call whose estimate passes the cap the caller set. */
export function withinCap(estimate: number, maxCost?: number) {
  if (maxCost !== undefined && estimate > maxCost) return refuse(
    `the estimate is ${estimate} millionths of a dollar, over the cap `
    + `of ${maxCost}: nothing was sent`);
  return undefined;
}

/** What a client-work route is about to use, for `clientWorkGuard`. */
export type RouteUse = {
  /** Model and tier names, row key and any size, as written. */
  model: string;
  row?: string;
  /** The size asked for, such as `720p`, `1080p`, `2K` or `4K`. */
  size?: string;
};

const BARRED = /(^|[^a-z0-9])(flash|lite|mini|draft)([^a-z0-9]|$)/i;
const SIZE_480 = /(^|[^0-9])480p?([^0-9]|$)/i;
const SIZE_4K = /(^|[^a-z0-9])4k([^a-z0-9]|$)/i;

/** Refuses Flash, Lite, Mini, draft and 480p rows for client work
 * (ledger 4db), and any 4K size without the client's written ask
 * (4dc). Pure: it spends nothing and reads no key. */
export function clientWorkGuard(u: RouteUse, writtenAsk4k = false) {
  const text = [u.model, u.row ?? "", u.size ?? ""].join(" ");
  const bar = BARRED.exec(text);
  if (bar) return refuse(`"${bar[2]}" rows are not used for client work: `
    + `${u.model}`);
  if (SIZE_480.test(text)) return refuse(
    `480p is not used for client work: ${u.model}`);
  if (SIZE_4K.test(text) && !writtenAsk4k) return refuse(
    `4K needs the client's written ask first: ${u.model}`);
  return undefined;
}
