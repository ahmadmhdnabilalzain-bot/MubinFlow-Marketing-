// The points of a review: each is data with an id, the words, the rule
// it rests on and a kind. A point blocks only for a ground the protocol
// names; the rest is advice. The ledger keeps every point of a document
// with who closed it and how.
import { z } from "zod";
import { text } from "./primitives";
import { marketingWhole } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingSameWords, marketingSpoken }
  from "./marketing-empty-words";
import list from "../../../org/talk-content.json";
import { hollowAt } from "../../../tools/lib/talk-hollow.mjs";

const WISH = list.wish;

/** A point's id: unique within one document's history. */
export const MarketingPointId = z.string()
  .regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

/** `blocking` holds the document until answered; `note` is advice. */
export const MarketingPointKind = z.enum(["blocking", "note"]);
export type MarketingPointKind = z.infer<typeof MarketingPointKind>;

/** What a blocking point may rest on: a fault of fact, a broken rule,
 * a figure with no basis, harm to the client, the reviewer's own
 * department unable to deliver; or, after the first round only, a
 * fault the revision itself brought in. */
export const MARKETING_BLOCKING_GROUNDS = [
  "fact", "rule", "figure", "harm", "delivery", "revision",
] as const;
export const MarketingPointGround = z.enum(MARKETING_BLOCKING_GROUNDS);
export type MarketingPointGround = z.infer<typeof MarketingPointGround>;

/** A section of a document: the key of its body. */
export const MarketingSection = z.string()
  .regex(/^[A-Za-z][A-Za-z0-9_]{0,59}$/);

const part = (holds: string) => marketingWhole().describe(holds);

/** A change asked, in the parts of org/talk-content.json, kind
 * "change": whoever gets it needs to ask nothing more. */
const changeParts = z.strictObject({
  where: part("exactly where on the piece"),
  wrong: part("what is wrong there, and against what"),
  becomes: marketingWhole()
    .refine((s) => marketingSpoken(s), "say what it becomes")
    .describe("what it must become, so it can be seen or checked"),
  how: part("how to do it"),
  stays: part("what stays as it is"),
});

/** A change as it is written now. A point already filed is read by its
 * parts alone. */
export const MarketingChange = changeParts.superRefine(marketingSaidBack);
export type MarketingChange = z.infer<typeof MarketingChange>;

/** A `becomes` that only says what is wrong, or where, says nothing; nor
 * does a wish of taste as what it becomes, or how. */
export function marketingSaidBack(c: { where?: string | undefined;
  wrong?: string | undefined; becomes?: string | undefined;
  how?: string | undefined }, ctx: z.RefinementCtx): void {
  const { becomes } = c;
  for (const path of ["where", "wrong", "becomes", "how"] as const) {
    const v = c[path];
    if (v !== undefined && hollowAt(path, v)) {
      ctx.addIssue({ code: "custom", path: [path], message: WISH });
    }
  }
  if (becomes !== undefined && [c.where, c.wrong].some((q) =>
    q !== undefined && marketingSameWords(q, becomes))) {
    ctx.addIssue({ code: "custom", path: ["becomes"],
      message: "say what it becomes, not what is there now" });
  }
}

/** A point's words: its parts; where only what is wrong was said, that. */
export function marketingPointWords(p: { [K in keyof MarketingChange]?:
  string | undefined }): string {
  if (p.wrong === undefined) return "";
  if (p.where === undefined) return p.wrong;
  return `${p.wrong.replace(/[.\s]+$/, "")}. Where: ${p.where}. It must `
    + `become: ${p.becomes}. How: ${p.how}. Keep: ${p.stays}.`;
}

/** A point as a reviewer raises it. */
export const MarketingPoint = z.strictObject({
  id: MarketingPointId,
  ...changeParts.shape,
  rule: marketingWhole(),
  kind: MarketingPointKind,
  ground: MarketingPointGround.optional(),
  section: MarketingSection.optional(),
}).superRefine((p, ctx) => {
  marketingSaidBack(p, ctx);
  if (p.kind === "blocking" && p.ground === undefined) {
    ctx.addIssue({ code: "custom", path: ["ground"],
      message: "a blocking point names its ground" });
  }
  if (p.kind === "note" && p.ground !== undefined) {
    ctx.addIssue({ code: "custom", path: ["ground"],
      message: "a note names no ground" });
  }
});
export type MarketingPoint = z.infer<typeof MarketingPoint>;

/** The parts a kept point may hold: it says at least what is wrong. */
const keptParts = { ...changeParts.partial().shape,
  wrong: changeParts.shape.wrong };

/** A point as a filed review holds it. */
export const MarketingFiledPoint = z.strictObject({
  ...MarketingPoint.shape, ...keptParts });

/** How a reviewer closes an earlier blocking point of its own. */
export const MarketingPointClose = z.strictObject({
  point: MarketingPointId,
  how: z.enum(["fixed", "not-fixed", "withdrawn"]),
  /** The closer's own sentence; a talk is not closed without it. */
  words: text(1, 300).optional(),
});
export type MarketingPointClose = z.infer<typeof MarketingPointClose>;

/** The maker's answer to one blocking point, in the new version. */
export const MarketingPointAnswer = z.strictObject({
  point: MarketingPointId,
  done: text(1, 300),
});
export type MarketingPointAnswer = z.infer<typeof MarketingPointAnswer>;

/** One point in the document's ledger. `open` is a point still
 * standing; `notFixed` counts the times a reviewer kept it. */
export const MarketingLedgerPoint = z.strictObject({
  id: MarketingPointId,
  by: MarketingAgentId,
  version: z.number().int().min(1),
  ...keptParts,
  rule: marketingWhole(),
  kind: MarketingPointKind,
  ground: MarketingPointGround.optional(),
  section: MarketingSection.optional(),
  state: z.enum(["open", "fixed", "withdrawn", "recorded"]),
  closedBy: MarketingAgentId.optional(),
  closedIn: z.number().int().min(1).optional(),
  notFixed: z.number().int().min(0).optional(),
});
export type MarketingLedgerPoint = z.infer<typeof MarketingLedgerPoint>;
