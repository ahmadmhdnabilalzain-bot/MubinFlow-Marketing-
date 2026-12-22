// The Arabic editor's review of a piece, the regulated-sector table
// and the list of a client's users.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingRef } from "./marketing-fields";
import { MARKETING_AGENTS, MarketingAgentId } from "./marketing-org";
import {
  MarketingClientId,
  MarketingHash,
  MarketingRole,
  MarketingSigner,
  marketingData,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";
import { boundedData } from "./marketing-product-ids";

const ARABIC = /[؀-ۿ]/;
const arabicTerm = text(1, 120).refine((v) => ARABIC.test(v),
  { message: "must hold Arabic letters" });

/** A place in the piece or the document a finding refers to. */
export const MarketingFindingRef = z.string()
  .regex(/^[a-z0-9][a-z0-9._#-]{0,79}$/);

/** What a review looked at: a piece, or a document version. */
export const MarketingReviewSubject = z.union([
  z.strictObject({ piece: MarketingId }),
  z.strictObject({ document: MarketingRef }),
]);

/** The Arabic editor's review. The reviewer is never the author; both
 * are in the record. A review of a piece names the version of the
 * piece's texts it read. Key: its id. */
export const MarketingArabicReview = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  subject: MarketingReviewSubject,
  author: MarketingAgentId,
  reviewer: MarketingAgentId,
  verdict: z.enum(["passed", "failed", "unsure"]),
  findings: z.array(MarketingFindingRef).max(50),
  textsVersion: z.number().int().min(1).optional(),
  at: Timestamp,
}).superRefine((r, ctx) => {
  if ("piece" in r.subject && r.textsVersion === undefined) {
    ctx.addIssue({ code: "custom", path: ["textsVersion"],
      message: "a review of a piece names the texts version it read" });
  }
  if (r.author === r.reviewer) {
    ctx.addIssue({ code: "custom", path: ["reviewer"],
      message: "the reviewer is not the author" });
  }
  if (r.verdict === "failed" && r.findings.length === 0) {
    ctx.addIssue({ code: "custom", path: ["findings"],
      message: "a failed review names its findings" });
  }
});
export type MarketingArabicReview = z.infer<typeof MarketingArabicReview>;

const Sector = z.strictObject({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
  advertising: z.enum(["regulated", "prohibited"]),
  termsEn: z.array(text(1, 120)).min(1),
  termsAr: z.array(arabicTerm).min(1),
});

/** The regulated-sector table: each sector, whether advertising there
 * is regulated or prohibited, its terms in English and in Arabic; and
 * the terms of ordinary activities, which are not regulated. One
 * record, with a version. */
export const MarketingRegulatedSectors = z.strictObject({
  version: z.number().int().min(1),
  sectors: z.array(Sector).min(1),
  ordinaryTerms: z.strictObject({
    en: z.array(text(1, 120)).min(1),
    ar: z.array(arabicTerm).min(1),
  }),
}).superRefine((t, ctx) => {
  const seen = new Set<string>();
  t.sectors.forEach((s, i) => {
    if (seen.has(s.id)) {
      ctx.addIssue({ code: "custom", path: ["sectors", i, "id"],
        message: "one entry for each sector" });
    }
    seen.add(s.id);
  });
});
export type MarketingRegulatedSectors =
  z.infer<typeof MarketingRegulatedSectors>;

const ClientUser = z.strictObject({
  userId: boundedText(1, 80, "id"),
  role: MarketingRole.refine((r) => r !== "operator",
    { message: "a client's user is not the operator" }),
});

/** The users of a client, so that a notice can be addressed: at least
 * one owner. Key: the client. */
export const MarketingClientUsers = z.strictObject({
  client: MarketingClientId,
  users: z.array(ClientUser).min(1),
}).superRefine((c, ctx) => {
  if (!c.users.some((u) => u.role === "client-owner")) {
    ctx.addIssue({ code: "custom", path: ["users"],
      message: "a client has at least one owner" });
  }
  const ids = c.users.map((u) => u.userId);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      ctx.addIssue({ code: "custom", path: ["users", i, "userId"],
        message: "a user is listed once" });
    }
  });
});
export type MarketingClientUsers = z.infer<typeof MarketingClientUsers>;

/** The user ids of a client's owners, in the order listed. */
export function marketingOwnerIds(
  c: { users: { userId: string; role: string }[] }): string[] {
  return c.users.filter((u) => u.role === "client-owner")
    .map((u) => u.userId);
}

/** The agent id of the Arabic language editor, found in the roster by
 * its title and its place under the creative director, not retyped. */
export const MARKETING_ARABIC_REVIEWER: MarketingAgentId = (() => {
  const found = MARKETING_AGENTS.filter((a) => /arabic.*editor/i.test(a.title)
    && a.group === "creative" && a.reportsTo === "creative-director");
  if (found.length !== 1) throw new Error("one Arabic editor in the roster");
  return (found[0] as { id: MarketingAgentId }).id;
})();

/** The agent id of the Gulf Arabic reader, the second reader of
 * finished Arabic, found in the roster the same way. */
export const MARKETING_ARABIC_READER: MarketingAgentId = (() => {
  const found = MARKETING_AGENTS.filter((a) => /arabic.*reader/i.test(a.title)
    && a.group === "creative" && a.reportsTo === "creative-director");
  if (found.length !== 1) throw new Error("one Arabic reader in the roster");
  return (found[0] as { id: MarketingAgentId }).id;
})();

/** Everyone who may review Arabic: the editor, who writes and corrects
 * to the rules, and the reader, who judges the finished text as a Gulf
 * audience would. Neither reviews a text it wrote. */
export const MARKETING_ARABIC_REVIEWERS: readonly MarketingAgentId[] = [
  MARKETING_ARABIC_REVIEWER, MARKETING_ARABIC_READER];

/** The words of a piece, as they were when it was checked: a caption,
 * a speech script, the lines on the screen. At least one part is
 * present. Key: the piece and the version. Never changed after it is
 * made; a change is a new version. */
export const MarketingPieceTexts = z.strictObject({
  client: MarketingClientId,
  piece: MarketingId,
  version: z.number().int().min(1),
  captionData: boundedData(2200, "platform").optional(),
  speechScriptData: marketingData(5000).optional(),
  onScreenData: z.array(marketingData(300)).max(50),
  at: Timestamp,
}).refine((t) => t.captionData !== undefined
  || t.speechScriptData !== undefined || t.onScreenData.length > 0,
{ message: "a caption, a speech script or on-screen lines",
  path: ["captionData"] });
export type MarketingPieceTexts = z.infer<typeof MarketingPieceTexts>;

/** A client user's confirmation of the Arabic in a file: the hash of
 * the file confirmed, and who confirmed it: a client owner or a client
 * member, never the operator. Key: the piece and the file hash. Never
 * changed after it is made. */
export const MarketingArabicConfirmation = z.strictObject({
  client: MarketingClientId,
  piece: MarketingId,
  fileHash: MarketingHash,
  by: MarketingSigner,
  at: Timestamp,
}).refine((c) => c.by.role !== "operator",
  { message: "a client user confirms, not the operator",
    path: ["by", "role"] });
export type MarketingArabicConfirmation =
  z.infer<typeof MarketingArabicConfirmation>;
