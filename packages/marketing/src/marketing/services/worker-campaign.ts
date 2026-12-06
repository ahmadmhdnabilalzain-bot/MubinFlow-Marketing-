// What a platform's answer may change in a campaign record. From an
// answer the worker takes only what the operation it asked for can
// change, for the campaign it asked about; anything else is a wrong
// answer, and nothing of it is stored.
import type { MarketingPlatformCampaign } from "@payroll/contract";
import type { MarketingWorkerPayload } from "./worker-payload";

/** The shape every platform id must have. */
export const MARKETING_PLATFORM_ID = /^[A-Za-z0-9_.:-]{1,120}$/;

type Camp = MarketingPlatformCampaign;
const FIXED: (keyof Camp)[] = ["id", "client", "platform", "spec", "total",
  "totalEnforced", "platformCampaignIdData", "createdAt", "state"];

/** True when two records agree on every field but the named ones. */
function agree(a: Camp, b: Camp, except: (keyof Camp)[]): boolean {
  return FIXED.filter((k) => !except.includes(k))
    .every((k) => a[k] === b[k]);
}

/** What a create must have made: a new campaign for the released spec. */
function created(p: Extract<MarketingWorkerPayload, { op: "createCampaign" }>,
  got: Camp, enforced: boolean): Camp | null {
  const ok = got.spec === p.spec.id && got.client === p.spec.client
    && got.total === p.spec.common.total && got.state === "paused"
    && got.totalEnforced === enforced
    && got.platform === p.spec.platform.platform;
  return ok ? got : null;
}

/** The record to store after an answer, or null when the answer is not
 * one this operation could give. `enforced` is the capability's word on
 * whether the platform holds a campaign to its total. */
export function marketingWorkerCampaignRecord(
  p: MarketingWorkerPayload, got: Camp, enforced: boolean,
): Camp | null {
  if (!MARKETING_PLATFORM_ID.test(got.platformCampaignIdData)) return null;
  if (p.op === "createCampaign") return created(p, got, enforced);
  if (p.op !== "activate" && p.op !== "pause" && p.op !== "updateCampaign"
    && p.op !== "raiseTotal") return null;
  const was = p.campaign;
  if (p.op === "activate" || p.op === "pause") {
    const state = p.op === "activate" ? "active" : "paused";
    return got.state === state && agree(got, was, ["state"])
      ? { ...was, state } : null;
  }
  if (p.op === "updateCampaign") return agree(got, was, []) ? was : null;
  return p.op === "raiseTotal" && got.total === p.total
    && agree(got, was, ["total"]) ? { ...was, total: p.total } : null;
}
