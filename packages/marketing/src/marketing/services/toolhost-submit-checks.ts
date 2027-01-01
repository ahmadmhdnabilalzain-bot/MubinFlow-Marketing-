// The checks `artifact_submit` and `artifact_check` both run on a
// submission, as one list (am-40): each is run, and every fault is
// gathered, so a refusal never names one check at a time.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import { marketingCalendarCheck } from "./toolhost-calendar";
import { marketingIdsCheck } from "./toolhost-ids";
import { marketingNumbersCheck } from "./calendar-numbers";
import { marketingSizeCheck } from "./toolhost-size";
import { marketingShownCheck } from "./toolhost-shown";
import { marketingLeadersCheck } from "./toolhost-leaders";
import { marketingFiveCheck } from "./toolhost-five";
import {
  marketingAccountsCheck, marketingCoverageCheck,
} from "./toolhost-coverage";
import { marketingBriefCheck } from "./toolhost-brief";
import { marketingTargetsCheck } from "./toolhost-targets";
import { marketingCiteCheck } from "./toolhost-cite";
import { marketingPlanRatioCheck } from "./plan-ratios";
import { marketingReviewCheck } from "./toolhost-review";
import { marketingPackGateCheck } from "./toolhost-pack-gates";
import type { MarketingToolEnv } from "./toolhost-types";

type Submit = MarketingArtifactSubmitInput;
/** One fault of a submission: the refusal's reason and its words. */
export type SubmitFault = { code: string; message: string };
type Said = { message: string; code?: string } | null | undefined;
type Check = (env: MarketingToolEnv, tx: MarketingStoreOps, i: Submit) =>
  Promise<Said> | Said;

/** Every check of a submission, in the order they are told: its name,
 * the reason a fault of it carries (the check's own when it gives
 * one) and the check. */
export const MARKETING_SUBMIT_CHECKS: readonly { name: string;
  code?: string; run: Check }[] = [
  { name: "cite", code: "not-rendered", run: marketingCiteCheck },
  { name: "review", run: marketingReviewCheck },
  { name: "plan-ratio", code: "not-ready", run: marketingPlanRatioCheck },
  { name: "size", code: "over-size", run: marketingSizeCheck },
  { name: "calendar", code: "not-ready", run: marketingCalendarCheck },
  { name: "ids", code: "not-ready", run: marketingIdsCheck },
  { name: "numbers", code: "not-ready", run: marketingNumbersCheck },
  { name: "shown", code: "not-ready", run: marketingShownCheck },
  { name: "brief", code: "not-ready", run: marketingBriefCheck },
  { name: "coverage", code: "not-ready", run: marketingCoverageCheck },
  { name: "accounts", code: "not-ready", run: marketingAccountsCheck },
  { name: "five", code: "not-ready", run: marketingFiveCheck },
  { name: "leaders", code: "not-ready", run: marketingLeadersCheck },
  { name: "targets", code: "not-ready", run: marketingTargetsCheck },
  { name: "pack-scripts", code: "not-ready", run: marketingPackGateCheck },
];

/** A refusal as a fault: its reason, and its words without the reason
 * they begin with. */
export function marketingFaultOf(r: { message: string; code?: string },
  code?: string): SubmitFault {
  const at = /^([a-z]+(?:-[a-z]+)*): /.exec(r.message);
  const own = r.code && r.code !== "refused" ? r.code : at?.[1];
  const reason = code ?? own ?? "not-ready";
  return { code: reason, message: at && at[1] === reason
    ? r.message.slice(at[0].length) : r.message };
}

/** Every fault of every check. A check that throws once another has
 * found a fault is left for the next pass (it may rest on what the
 * fault broke); with no fault found, its error is the caller's. */
export async function marketingCheckFaults(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: Submit): Promise<SubmitFault[]> {
  const faults: SubmitFault[] = [];
  for (const c of MARKETING_SUBMIT_CHECKS) {
    let said: Said;
    try { said = await c.run(env, tx, i); } catch (e) {
      if (faults.length === 0) throw e;
      continue;
    }
    if (said) faults.push(marketingFaultOf(said, c.code));
  }
  return faults;
}

/** The refusal of a submission: one fault as it always read, several
 * as a numbered list under the first one's reason. */
export function marketingFaultsRefusal(faults: readonly SubmitFault[]) {
  const [first] = faults;
  if (!first) return marketingRefuse("store-failed", "no plan was made");
  if (faults.length === 1) return marketingRefuse(first.code, first.message);
  return marketingRefuse(first.code, `${faults.length} faults, fix all `
    + `of them in one revision: ${faults.map((f, n) => `(${n + 1}) ${
      f.message}`).join(" ")}`);
}
