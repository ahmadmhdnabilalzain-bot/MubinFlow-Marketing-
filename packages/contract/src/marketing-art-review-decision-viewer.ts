import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { MarketingHash } from "./marketing-product-ids";

/**
 * The three questions of the viewer that bear on attention, as data.
 * A report that finds a problem with one, calls it not applicable or
 * does not answer it holds the piece for a person (see the engine's
 * viewer hold). The reviewer's words never lift that hold.
 */
export const MARKETING_ATTENTION_QUESTIONS = [
  "about-after-two-seconds", "first-frame-stops-a-scroll",
  "one-thing-remembered",
] as const;
export type MarketingAttentionQuestion =
  (typeof MARKETING_ATTENTION_QUESTIONS)[number];

/** Who read the case as the platform expert. The social media manager;
 * the creative director only where the social media manager made the
 * document, and then marked as its own read. */
export const MarketingReviewPlatformRead = z.strictObject({
  by: z.enum(["social-media-manager", "creative-director"]),
  date: IsoDate,
  read: marketingProse(600),
  ownRead: z.boolean().optional(),
});

/** The viewer's words are the host's: the hash of the final file whose
 * report they are, or why there is no rendered file. The agent types
 * none of the viewer's answers. */
export const MarketingReviewViewer = z.union([
  z.strictObject({ report: MarketingHash }),
  z.strictObject({ none: text(1, 300) }),
]);

/** One row on one of the three attention questions: the viewer's
 * answer stands, or the signer overrules it, with the reason. */
export const MarketingReviewOnViewerRow = z.strictObject({
  question: z.enum(MARKETING_ATTENTION_QUESTIONS),
  stance: z.enum(["stands", "overrules"]),
  reason: marketingProse(500),
});
export const MarketingReviewOnViewer =
  marketingTable(MarketingReviewOnViewerRow, { max: 3 });

type Ctx = z.RefinementCtx;
type Read = z.infer<typeof MarketingReviewPlatformRead>;

/** The rules that read the viewer and the platform read together. */
export function checkViewerRows(a: {
  platformExpertRead: Read;
  viewer: z.infer<typeof MarketingReviewViewer>;
  onViewer: z.infer<typeof MarketingReviewOnViewer>;
}, ctx: Ctx) {
  const add = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path: ["attentionReview", ...path],
      message });
  const r = a.platformExpertRead;
  if (r.by === "creative-director" && r.ownRead !== true) {
    add(["platformExpertRead", "ownRead"],
      "the creative director's read is marked as its own read");
  }
  if (r.by === "social-media-manager" && r.ownRead === true) {
    add(["platformExpertRead", "ownRead"],
      "only the creative director's read is marked as its own");
  }
  const seen = a.onViewer.map((x) => x.question);
  const want = "report" in a.viewer ? MARKETING_ATTENTION_QUESTIONS : [];
  for (const q of MARKETING_ATTENTION_QUESTIONS) {
    const n = seen.filter((x) => x === q).length;
    const rows = (want as readonly string[]).includes(q) ? 1 : 0;
    if (n !== rows) {
      add(["onViewer"], want.length === 0
        ? "with no viewer report there is no row on the viewer"
        : `onViewer has a row for ${q}, once`);
    }
  }
}
