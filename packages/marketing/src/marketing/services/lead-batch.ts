// A batch of leads for the hand-off: repeated keys are dropped, and
// each refusal is listed with the reference it came from.
import { marketingMakeLead } from "./lead-make";
import type { MarketingLeadInput, MarketingLeadRecord } from "./lead-types";

export type MarketingLeadBatch = {
  leads: MarketingLeadRecord[];
  refused: { ref: string; code: string; message: string }[];
  repeats: number;
};

export function marketingMakeLeadBatch(
  inputs: MarketingLeadInput[]): MarketingLeadBatch {
  const seen = new Set<string>();
  const out: MarketingLeadBatch = { leads: [], refused: [], repeats: 0 };
  for (const i of inputs) {
    const r = marketingMakeLead(i);
    if (!r.ok) {
      out.refused.push({ ref: i.ref, code: r.code, message: r.message });
    } else if (seen.has(r.lead.key)) {
      out.repeats += 1;
    } else {
      seen.add(r.lead.key);
      out.leads.push(r.lead);
    }
  }
  return out;
}
