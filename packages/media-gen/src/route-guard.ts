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
  opts: { key?: boolean } = {}) {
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
