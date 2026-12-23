// Community records: one inbound comment or message and the clock on it.
// Windows and the meaning of "first response" come from the community
// manager pack, read 2026-12-10: skills/community-manager/frameworks/
// response-windows.md and measuring-answers.md. Windows are starting
// points marked [judgment] there; a client's own signed windows may be
// passed in and replace them.
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";

export const CommunityClass = z.enum(["emergency", "complaint",
  "buying-intent", "question", "praise", "spam", "regulated"]);
export type CommunityClass = z.infer<typeof CommunityClass>;

const Iso = z.string().refine((s) => !Number.isNaN(Date.parse(s)),
  { message: "an ISO date and time" });

/** What stopped the clock. An acknowledgement ("thanks for your
 * message") stops it for praise only. A holding line names a person and
 * a time; an answer answers. */
export const CommunityReplyKind = z.enum(["answer", "holding",
  "acknowledgement"]);

export const CommunityItem = z.strictObject({
  id: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
  platform: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
  cls: CommunityClass,
  receivedAt: Iso,
  /** Received outside the client's duty hours (Gulf time). */
  outOfHours: z.boolean().default(false),
  firstReply: z.strictObject({ at: Iso, kind: CommunityReplyKind })
    .optional(),
});
export type CommunityItem = z.infer<typeof CommunityItem>;

/** A window in minutes for duty hours and for out of hours. */
export interface CommunityWindow { readonly duty: number;
  readonly out: number }
export type CommunityWindows = Readonly<Record<CommunityClass,
  CommunityWindow>>;

const DAY = 1440;
/** Starting windows from the pack. Law, medical and money: the public
 * line in 60 minutes; the hand-up is a separate 4 hours not counted here. */
export const COMMUNITY_WINDOWS: CommunityWindows = {
  emergency: { duty: 15, out: 15 },
  complaint: { duty: 60, out: 240 },
  "buying-intent": { duty: 60, out: 240 },
  question: { duty: 120, out: 120 },
  praise: { duty: DAY, out: DAY },
  spam: { duty: 240, out: 240 },
  regulated: { duty: 60, out: 60 },
};

/** Parse records; a bad one is named, never skipped. */
export function communityItems(raw: readonly unknown[]): CommunityItem[] {
  return raw.map((r, i) => {
    const p = CommunityItem.safeParse(r);
    if (!p.success) throw new Error(`community record ${i} is not valid: `
      + p.error.issues.map((x) => `${x.path.join(".")} ${x.message}`)
        .join("; "));
    return p.data;
  });
}

/** The window for an item, in minutes. */
export function communityWindowFor(item: CommunityItem,
  windows: CommunityWindows = COMMUNITY_WINDOWS): number {
  const w = windows[item.cls];
  return item.outOfHours ? w.out : w.duty;
}

/** Does the first reply stop the clock for this class? */
export function communityStopsClock(item: CommunityItem): boolean {
  const r = item.firstReply;
  if (r === undefined) return false;
  if (r.kind !== "acknowledgement") return true;
  return item.cls === "praise";
}
