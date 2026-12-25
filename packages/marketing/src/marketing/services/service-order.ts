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

const OURS = "our logo, which you approved";
type Stored = Pick<MarketingStore, "get" | "transaction">;

/** What the chat's agent is told about the order of work (LEDGER 4lu):
 * the first two questions, the whole path for this client, and after our
 * logo's approval that only their yes is asked. */
export async function marketingOrderNote(store: Pick<MarketingStore, "get">,
  st: { client: string; service: string;
    floor: Record<string, { value: string } | undefined> }):
  Promise<string | undefined> {
  if (st.floor["logoFiles"]?.value === OURS) {
    return "Their logo is approved and in hand: do not ask for logo "
      + "files. Tell them this order can start and ask only for their yes.";
  }
  const has = await marketingClientHas(store, st.client);
  if (has.logo && has.site) return undefined;
  const path = marketingPathWords([st.service], { ...has, site: true });
  return "Your first two questions, before any other: do you have a "
    + "website? do you have a logo? Skip one the client has already "
    + "answered, here or earlier; never ask it twice."
    + (path ? ` If they have no logo, tell them at the start, in your own `
      + `words: ${path}` : "");
}

/** Our logo is approved: every chat that waited for one has it now.
 * The services that were waiting. */
export async function marketingLogoApproved(store: Stored, client: string,
  at: string): Promise<string[]> {
  const woken: string[] = [];
  for (const service of CHATS) {
    if (!NEEDS[service]?.includes("logo")) continue;
    const key = marketingChatKey(client, service);
    await store.transaction(client, async (tx) => {
      const r = await tx.get(client, "intake-chat", key);
      if (!r.ok || r.record.service !== service
        || r.record.floor["logoFiles"] !== undefined) return r;
      const w = await tx.replace(client, "intake-chat", { ...r.record,
        floor: { ...r.record.floor, logoFiles: { value: OURS, at } } },
      r.version);
      if (w.ok) woken.push(service);
      return w;
    });
  }
  return woken;
}
