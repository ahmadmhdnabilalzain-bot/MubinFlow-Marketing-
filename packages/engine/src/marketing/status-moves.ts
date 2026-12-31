import { z } from "zod";
import {
  IsoDate,
  MarketingAgentId,
  MarketingChange, MarketingPoint,
  MarketingPointClose,
  MarketingSection,
  MarketingVerdict,
  text,
  MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import type { MarketingStandingRelease } from "@payroll/contract";

const date = IsoDate;
const by = MarketingAgentId;

const ClientApproval = z.strictObject({
  name: text(1, 80),
  role: text(1, 120),
  date,
  proof: text(1, 300),
});

/** The client's approval, as a move carries it. */
export type MarketingClientApproval = z.infer<typeof ClientApproval>;

const MOVES = [
  z.strictObject({ kind: z.literal("submit"), by }),
  z.strictObject({ kind: z.literal("review"), by,
    verdict: MarketingVerdict.optional(), date,
    note: text(1, 500).optional(),
    points: z.array(MarketingPoint).max(MARKETING_RUNAWAY_ITEMS).optional(),
    closes: z.array(MarketingPointClose).max(MARKETING_RUNAWAY_ITEMS).optional(
      ),
    touches: z.array(MarketingSection).max(MARKETING_RUNAWAY_ITEMS).optional(
      ) }),
  z.strictObject({ kind: z.literal("sign-off"), by, date,
    recorded: z.array(z.string()).max(MARKETING_RUNAWAY_ITEMS).optional() }),
  z.strictObject({ kind: z.literal("return"), by, date,
    items: z.array(MarketingChange).max(MARKETING_RUNAWAY_ITEMS).optional(),
    closes: z.array(MarketingPointClose).max(MARKETING_RUNAWAY_ITEMS)
      .optional() }),
  z.strictObject({ kind: z.literal("approve"), by, date }),
  z.strictObject({ kind: z.literal("client-approve"),
    ...ClientApproval.shape }),
  z.strictObject({ kind: z.literal("client-return"),
    name: text(1, 80), role: text(1, 120), date }),
  z.strictObject({ kind: z.literal("post-return"),
    name: text(1, 80), role: text(1, 120), date }),
  z.strictObject({ kind: z.literal("source-corrected"), by, date,
    reason: text(1, 300) }),
  z.strictObject({ kind: z.literal("release"), by: text(1, 80), date,
    level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
    standingRelease: text(1, 120).optional(),
    clientApproval: ClientApproval.optional() }),
  z.strictObject({ kind: z.literal("show"), by, date,
    level: z.union([z.literal(0), z.literal(1), z.literal(2)]) }),
  z.strictObject({ kind: z.literal("supersede") }),
] as const;

/** The schema of a move: one strict object per kind. */
export const MarketingMoveSchema = z.discriminatedUnion("kind", MOVES);

/** The only moves a document can make: an agent cannot set a status. */
export type MarketingMove = z.infer<typeof MarketingMoveSchema>;

/** What the move needs to know that the envelope does not say. */
export type MarketingMoveFacts = {
  today: string;
  major: boolean;
  /** The row's own reviewers asked for on this document. */
  requiredReviewers?: readonly MarketingAgentId[];
  /** True when this document carries Arabic (the caller decides it with
   * `marketingCarriesArabic`): the editor never reviews what it wrote.
   * The editor reviews only when its row lists it; Arabic alone never
   * adds it. */
  carriesArabic?: boolean;
  newerSignedOff: boolean;
  standingRelease?: MarketingStandingRelease;
  /** Narrows the row's `waivedBy` list; it never widens it. */
  waivedBy?: readonly string[];
};

/** False when the value names a kind of move that does not exist. */
export function marketingKnownMove(value: unknown): boolean {
  try {
    const kind = (value as { kind?: unknown } | null)?.kind;
    if (typeof kind !== "string") return true;
    return MOVES.some((m) => m.shape.kind.value === kind);
  } catch {
    return false;
  }
}

/** A one-sentence reason a move is not valid, or null when it is. */
export function marketingMoveProblem(value: unknown): string | null {
  try {
    const r = MarketingMoveSchema.safeParse(value);
    if (r.success) return null;
    const at = r.error.issues[0]?.path.join(".") ?? "";
    return `The move is not valid${at === "" ? "" : ` at ${at}`}.`;
  } catch {
    return "The move is not valid.";
  }
}
