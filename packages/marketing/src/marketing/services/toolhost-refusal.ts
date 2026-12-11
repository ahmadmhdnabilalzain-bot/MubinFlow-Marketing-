// A refusal of the store or the step, as a tool refusal.
import {
  MARKETING_TOOL_REASONS, marketingToolNo, type MarketingToolAnswer,
} from "./toolhost-types";

/** A refusal of the store or the step, as a tool refusal. */
export function refusal(code: string, message: string):
  MarketingToolAnswer {
  const hit = MARKETING_TOOL_REASONS.find((k) => k === code);
  return marketingToolNo(hit ?? "store-failed", message);
}
