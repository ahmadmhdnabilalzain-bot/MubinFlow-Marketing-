// The one change the product makes to a Google Ads campaign after it
// is made: its status. `ENABLED` is sent only by the caller's approval
// gate; `PAUSED` stops it. The request holds `update` operations on the
// named campaign and ads with the update mask `status` and nothing
// else, so no budget, keyword or word can be changed here. It goes to
// the same mutate address as the create (gads-write.ts). A status is
// the same however often it is set, so a repeat is safe.
import { marketingOk } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { poster, type Op } from "./gads-write";
import type { AdsOptions } from "./gads-auth";

export type CampaignStatus = "ENABLED" | "PAUSED";
export type StatusAsk = { customer: string;
  /** `customers/{c}/campaigns/{id}` as the create answered it. */
  campaign: string;
  /** `customers/{c}/adGroupAds/{g}~{a}`; switched with it. */
  ads?: string[] };

const NAME = (c: string, kind: string) => new RegExp(
  `^customers/${c}/${kind}/\\d+(~\\d+)?$`);

/** The operations of a status change, or why they may not be sent. */
export function statusOps(a: StatusAsk, status: CampaignStatus):
{ ok: true; ops: Op[] } | { ok: false; why: string } {
  if (!/^\d{1,15}$/.test(a.customer)) return { ok: false,
    why: "an account number is digits only" };
  const ads = a.ads ?? [];
  if (!NAME(a.customer, "campaigns").test(a.campaign)
    || ads.some((x) => !NAME(a.customer, "adGroupAds").test(x))) {
    return { ok: false, why: "not a campaign or ad of this account" };
  }
  const update = (kind: string, resourceName: string) => ({ [kind]: {
    update: { resourceName, status }, updateMask: "status" } });
  return { ok: true, ops: [...ads.map((x) =>
    update("adGroupAdOperation", x)),
  update("campaignOperation", a.campaign)] };
}

export function createAdsStatus(o: AdsOptions) {
  const post = poster(o);
  return async (a: StatusAsk, status: CampaignStatus) => {
    const made = statusOps(a, status);
    if (!made.ok) return refuse("invalid-input", made.why);
    const r = await post(a.customer, { mutateOperations: made.ops });
    return r.ok ? marketingOk({ status }) : r;
  };
}
