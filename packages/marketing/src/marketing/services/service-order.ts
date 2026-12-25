// What must exist before each service (LEDGER 4lu, 5dq): read from the
// one table, org/service-order.json, by the talk (which lines close),
// the client's list and the payment door.
import {
  marketingChatKey, type MarketingSignupService,
} from "@payroll/contract";
import table from "../../../../../org/service-order.json";
import type { MarketingStore } from "../ports";

export type MarketingNeed = "logo" | "site";
export type MarketingHas = Record<MarketingNeed, boolean>;
const PATH = table.path as MarketingNeed[];
const NEEDS = table.needs as Record<string, MarketingNeed[]>;
const NAMES = table.names as Record<string, string>;

/** Whether the answer says there is none of it. */
export const marketingSaysNone = (need: MarketingNeed, value: string) =>
  table.have[need].none.some((p) => new RegExp(p, "iu")
    .test(value.normalize("NFC").trim()));

/** What this service still waits for, in the order of the path. */
export const marketingServiceWaits = (service: string,
  has: MarketingHas): MarketingNeed[] => PATH.filter((n) =>
  NEEDS[service]?.includes(n) === true && !has[n]);

/** The whole order, told at once; "" when nothing is in the way. */
export function marketingPathWords(services: readonly string[],
  has: MarketingHas): string {
  const need = new Set(services.flatMap((s) =>
    marketingServiceWaits(s, has)));
  // a website to be built waits for the logo itself
  if (need.has("site")) {
    for (const n of marketingServiceWaits("website", has)) need.add(n);
  }
  if (need.size === 0) return "";
  const steps = PATH.filter((n) => need.has(n))
    .map((n) => table.have[n].step);
  const given = new Set(PATH.filter((n) => need.has(n))
    .map((n) => table.have[n].gives));
  const after = [...new Set(services.filter((s) => !given.has(s)
    && marketingServiceWaits(s, has).length).map((s) => NAMES[s]!))];
  return `We start with ${[...steps, ...after].join(", then ")}. `
    + "Your other orders are saved and wait, with nothing to pay until "
    + "their turn.";
}

/** The lines that hold what a client has, by the chat that asks them.
 * The logo chat's address is the one to print, not a live site. */
const LINES: Record<MarketingNeed, string[]> = {
  logo: ["logoFiles"], site: ["site", "website"] };
const CHATS = Object.keys(NEEDS).filter((s) => s !== "paid")
  .concat("logo-identity") as MarketingSignupService[];
const counts = (need: MarketingNeed, value: string) =>
  !marketingSaysNone(need, value)
  && (need === "logo" || /\p{L}\.\p{L}{2,}/u.test(value));

/** What this client has: their own, from their answers or an order's
 * form, or a logo of ours once they have approved it. */
export async function marketingClientHas(
  store: Pick<MarketingStore, "get">, client: string,
  ours: { logoApproved?: boolean; siteGiven?: boolean } = {}):
  Promise<MarketingHas> {
  const has: MarketingHas = { logo: ours.logoApproved === true,
    site: ours.siteGiven === true };
  for (const service of CHATS) {
    const r = await store.get(client, "intake-chat",
      marketingChatKey(client, service));
    if (!r.ok) continue;
    for (const need of PATH) {
      if (service === "logo-identity" && need === "site") continue;
      has[need] ||= LINES[need].some((f) => {
        const at = r.record.floor[f];
        return at !== undefined && counts(need, at.value);
      });
    }
  }
  return has;
}
