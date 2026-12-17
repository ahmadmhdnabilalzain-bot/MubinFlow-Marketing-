// The paid side of the Meta connector: campaigns, boosts, limits,
// spend and results, and the one call that stops everything. The
// port's methods are filled in here; `ads` holds what the port has
// no place for (choosing the ad account, reading the limit, stopping
// at once). Each writing method takes the worker capability first
// and a key; each writes paused or lowers, and never raises.
import {
  marketingHolds, marketingIsKey, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { describe, openAds, readAcct, useAccount } from "./ads-account";
import { boost } from "./ads-boost";
import { createCampaign } from "./ads-campaign";
import { readLimit, setAccountLimit } from "./ads-limit";
import { readResults, readSpend } from "./ads-spend";
import { activate, pause, stopAll } from "./ads-switch";
import { updateCampaign } from "./ads-update";
import type { MetaCtx } from "./ctx";
import type { Ans } from "./graph";
import { spendPhaseRefusal } from "./phase";

type Port = Pick<MarketingConnector, "createCampaign" | "updateCampaign"
  | "activate" | "pause" | "setAccountLimit" | "boost" | "createAudience"
  | "raiseTotal" | "readSpend" | "readInvoices">;
type Keyed = { idempotencyKey: string };

const refuse = (m: string) => marketingRefuse("operation-not-offered", m);
const gated = <A extends Keyed>(f: (c: string, i: A) => Ans<object>) =>
  async (cap: unknown, client: string, i: A) => {
    if (!marketingHolds(cap, "worker")) return marketingRefuse(
      "not-permitted", "the action worker alone writes");
    if (!marketingIsKey(i?.idempotencyKey)) return marketingRefuse(
      "invalid-input", "idempotency key");
    return f(client, i);
  };

const AUDIENCE = "Meta's saved_audiences edge page says creating is not "
  + "possible there, and its node page was not found; an audience's "
  + "targeting goes into each ad set of a plan instead. A customer list "
  + "needs the client's consent record, which this unit does not hold";
const RAISE = "raising a total needs a limit from the caller, which "
  + "this call has no place for; make a new plan within a new limit";

/** The paid methods of the port. */
export function metaAds(ctx: MetaCtx): Port {
  const ops = {
    createCampaign: gated((c, i: never) => createCampaign(ctx, c, i)),
    updateCampaign: gated((c, i: never) => updateCampaign(ctx, c, i)),
    activate: gated(async (c, i: never) => spendPhaseRefusal(ctx)
      ?? activate(ctx, c, i)),
    pause: gated((c, i: never) => pause(ctx, c, i)),
    setAccountLimit: gated((c, i: never) => setAccountLimit(ctx, c, i)),
    boost: gated(async (c, i: never) => spendPhaseRefusal(ctx)
      ?? boost(ctx, c, i)),
    createAudience: gated(async () => refuse(AUDIENCE)),
    raiseTotal: gated(async () => refuse(RAISE)),
  };
  return { ...ops, readInvoices: async () => refuse("readInvoices: no "
    + "page about invoices was read in this unit"),
  readSpend: (client, i) => i?.platform === "meta-ads"
    ? readSpend(ctx, client, i) as ReturnType<Port["readSpend"]>
    : Promise.resolve(refuse("readSpend: only meta-ads is read")) } as Port;
}

/** Results for the ad platform, by day and level. */
export const adsResults = readResults;

/** What the port has no place for. */
export function adsExtras(ctx: MetaCtx) {
  return {
    /** Chooses the ad account (`act_` and digits) after reading it. */
    useAccount: (cap: unknown, client: string, i: { adAccount: unknown }) =>
      useAccount(ctx, cap, client, i),
    /** The account's own limit, what is spent and what is left. */
    readLimit: (client: string) => readLimit(ctx, client),
    /** Pauses every running campaign of the account. */
    stopAll: gated((c, i: Keyed) => stopAll(ctx, c, i)),
    /** The account as it stands (currency, status, limit). */
    account: async (client: string) => {
      const o = await openAds(ctx, client);
      if (!o.ok) return o;
      const a = await readAcct(ctx, client, o);
      return a.ok ? { ok: true as const, account: describe(a.acct) } : a;
    },
  };
}
