// The pre-publish gate: pure checks over a slot's records. It holds a
// slot back, with the reason, when an AI-made post has no label, an
// asset has no alt text, the slot lies outside the plan's sizing, or
// the final check mark is missing or not made 30 minutes before.
import type {
  MarketingPrepublishSizing, MarketingPrepublishSlot,
} from "@payroll/contract";
import { MARKETING_LABEL_RULES, marketingLabelRequired }
  from "./prepublish-rules";

export type Finding = {
  code: "ai-label" | "alt-text" | "outside-sizing" | "no-mark"
    | "stale-mark" | "late-mark";
  slot: string;
  message: string;
};

/** The minutes before release the final check is made by. */
export const MARKETING_MARK_LEAD_MINUTES = 30;
/** A mark older than this before release is too old to trust. */
export const MARKETING_MARK_MAX_AGE_HOURS = 24;
const MIN = 60_000;
const DAY = 86_400_000;

type Slot = MarketingPrepublishSlot;

export function labelFindings(s: Slot): Finding[] {
  if (!s.aiMade || !marketingLabelRequired(s.platform)) return [];
  if (s.aiLabelSet) return [];
  const r = MARKETING_LABEL_RULES[s.platform];
  const where = r.how === "field" ? `set ${r.field}`
    : "set it in the app and record it";
  return [{ code: "ai-label", slot: s.id, message: `AI-made post on `
    + `${s.platform} has no label: ${where} (${r.page})` }];
}

export function altFindings(s: Slot): Finding[] {
  return s.assets
    .filter((a) => a.kind === "picture" && !a.altText?.trim())
    .map((a) => ({ code: "alt-text" as const, slot: s.id,
      message: `picture ${a.id} has no alt text` }));
}

/** The slot lies inside the days and the piece count the plan holds. */
export function sizingFindings(s: Slot, z: MarketingPrepublishSizing,
  slotsInPeriod: number): Finding[] {
  // the plan's days are Dubai days
  const start = Date.parse(`${z.periodStart}T00:00:00+04:00`);
  const due = Date.parse(s.dueAt);
  const out: Finding[] = [];
  if (due < start || due >= start + z.days * DAY) {
    out.push({ code: "outside-sizing", slot: s.id, message: `due `
      + `${s.dueAt} is outside the ${z.days} days from ${z.periodStart}` });
  }
  if (slotsInPeriod > z.askedPieces) {
    out.push({ code: "outside-sizing", slot: s.id, message: `the period `
      + `holds ${slotsInPeriod} slots; the plan's sizing allows `
      + `${z.askedPieces}` });
  }
  return out;
}

/** The final check mark: present, on this text, and made at least 30
 * minutes before release (and within a day of it). */
export function markFindings(s: Slot): Finding[] {
  const m = s.mark;
  if (!m) return [{ code: "no-mark", slot: s.id,
    message: "no final check mark is recorded" }];
  const due = Date.parse(s.dueAt);
  const at = Date.parse(m.recordedAt);
  if (m.contentHash !== s.contentHash) {
    return [{ code: "stale-mark", slot: s.id,
      message: "the piece changed after the mark was recorded" }];
  }
  if (at > due - MARKETING_MARK_LEAD_MINUTES * MIN) {
    return [{ code: "late-mark", slot: s.id, message: "the mark was "
      + `recorded less than ${MARKETING_MARK_LEAD_MINUTES} minutes `
      + "before release" }];
  }
  if (at < due - MARKETING_MARK_MAX_AGE_HOURS * 60 * MIN) {
    return [{ code: "stale-mark", slot: s.id, message: "the mark is "
      + `more than ${MARKETING_MARK_MAX_AGE_HOURS} hours before release` }];
  }
  return [];
}
