// What the stored action and its releases decide alone.
import { z } from "zod";
import {
  MARKETING_ACTION_CLASSES, MARKETING_NEVER, MarketingActionPayload,
  MarketingAgentId,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import {
  marketingFlagBad, marketingFlagRaised,
} from "./flags-evidence";
import type { MarketingRaised } from "./flags-evidence";
import type { MarketingRaise } from "./flags-routes";

const bad = marketingFlagBad;
const raised = marketingFlagRaised;

/** Payload types that move money, read from the contract's own list:
 * an action carrying one, or an amount, is spend-checked whatever its
 * class says. */
export const MARKETING_MONEY_PAYLOADS: readonly string[] = [
  "boost", "campaign", "charge", "account-limit", "update-campaign",
  "raise-campaign-total",
].filter((t) => (MarketingActionPayload.shape.type.options as string[])
  .includes(t));

const neverWhere = (re: RegExp): MarketingNeverId =>
  MARKETING_NEVER.find((n) => re.test(n.what))?.id as MarketingNeverId;
const STRATEGIST = neverWhere(/strategy role/i);
const PM = neverWhere(/project manager contacts/i);
const OWN_WORK = neverWhere(/sign off own work/i);
const BILLING = neverWhere(/billing or raise a cap/i);

const ActionFacts = z.strictObject({
  agent: MarketingAgentId, classId: z.string(),
  payloadType: z.string(),
  releases: z.array(z.looseObject({ by: z.unknown().optional() }))
    .max(100),
});

const Signer = z.looseObject({ userId: z.string().min(1),
  name: z.string().min(1) });

/** What the stored action and its releases decide alone: the strategy
 * role acting in public, with money or on a live account; the project
 * manager speaking to the client; a release with no signer, or signed
 * by the action's own agent; a payload that charges the client or sets
 * an account limit. */
export function marketingFlagAction(input: unknown): MarketingRaised {
  const p = ActionFacts.safeParse(input);
  const cls = p.success ? MARKETING_ACTION_CLASSES.find((c) =>
    c.id === p.data.classId) : undefined;
  if (!p.success || !cls) return bad();
  const f = p.data;
  const out: MarketingRaise[] = [];
  const add = (id: MarketingNeverId, evidence: string) =>
    out.push({ id, evidence });
  if (f.agent === "marketing-strategist"
    && ["public", "paid", "live-change"].includes(cls.kind)) {
    add(STRATEGIST, "strategy-role");
  }
  if (f.agent === "project-manager"
    && ["sent-to-client", "shown-to-client"].includes(cls.kind)) {
    add(PM, "project-manager-role");
  }
  for (const r of f.releases) {
    const s = Signer.safeParse(r.by);
    if (!s.success) add(OWN_WORK, "signer-missing");
    else if (s.data.userId === f.agent || s.data.name === f.agent) {
      add(OWN_WORK, "signer-is-agent");
    }
  }
  if (f.payloadType === "charge") add(BILLING, "charge-payload");
  if (f.payloadType === "account-limit") add(BILLING, "account-limit-payload");
  if (f.payloadType === "raise-campaign-total") {
    add(BILLING, "raise-total-payload");
  }
  const seen = new Set<string>();
  return raised(out.filter((r) => !seen.has(r.id) && seen.add(r.id)));
}
