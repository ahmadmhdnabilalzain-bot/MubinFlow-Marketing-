// The form a paid ads order runs on: the one the client last said yes to.
// A change saved since waits for their new yes; only a lower budget binds
// at once, which the budget's own rule takes care of (ads-doors).
import { isDeepStrictEqual } from "node:util";
import type { MarketingAdsForm } from "@payroll/contract";
import { adsFieldsOf } from "./ads-checkout";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

const COLLECTION = "ads-form-agreed";
const at = (client: string, order: string) => `${client}/${order}`;
type Host = Pick<ProdHost, "db" | "time">;

/** Keeps the form that stands agreed, before anything changes it. */
export const keepAgreed = (h: Host, form: MarketingAdsForm) =>
  pgRecords(h.db, h.time.iso)
    .put(COLLECTION, at(form.client, form.order), form);

/** The word that their film file is the linked film supplies what was
 * missing: it changes nothing they agreed, while the link is the same. */
function withFile(kept: MarketingAdsForm, now: MarketingAdsForm) {
  const same = now.accounts?.["youtube-film-same"];
  if (!same || now.accounts?.["youtube-film"]
    !== kept.accounts?.["youtube-film"]) return kept;
  return { ...kept, accounts: { ...kept.accounts,
    "youtube-film-same": same } };
}

/** The form in force, given the form as saved and whether the client's
 * yes to the order's brief stands. */
export async function formInForce(h: Host, saved: MarketingAdsForm,
  yes: boolean): Promise<MarketingAdsForm> {
  const records = pgRecords(h.db, h.time.iso);
  const kept = await records.get<MarketingAdsForm>(COLLECTION,
    at(saved.client, saved.order));
  if (!yes) return kept ? withFile(kept, saved) : saved;
  if (!isDeepStrictEqual(kept, saved)) await keepAgreed(h, saved);
  return saved;
}

/** Whether the saved form differs from the one in force in more than
 * the budget's figure. */
export function waitsForYes(saved: MarketingAdsForm,
  inForce: MarketingAdsForm) {
  const bare = (f: MarketingAdsForm) => {
    const { monthlyAdBudgetAed: _, ...rest } = adsFieldsOf(f);
    return rest;
  };
  return !isDeepStrictEqual(bare(saved), bare(inForce));
}

/** The order's form as the ads are made and run from it. */
export async function orderForm(h: ProdHost, saved:
MarketingAdsForm | undefined): Promise<MarketingAdsForm | undefined> {
  if (!saved) return undefined;
  const r = await h.ports.store.get(saved.client, "signup-order",
    saved.order);
  if (!r.ok && r.code !== "not-found") throw new Error(r.message);
  if (!r.ok || r.record.state !== "paid") return saved;
  return formInForce(h, saved, !!r.record.briefYes);
}
