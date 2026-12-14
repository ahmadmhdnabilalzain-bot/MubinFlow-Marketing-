import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingCheckRow } from "./marketing-alternatives";

export const MARKETING_LOGO_USES = [
  "signage", "vehicle", "card", "app-icon", "favicon", "stamp", "social",
  "print", "packaging", "uniform",
] as const;

const Names = marketingSection({
  english: text(1, 120),
  arabic: marketingKnown(text(1, 160)),
  tagline: marketingKnown(text(1, 200)),
});

const Use = z.strictObject({
  use: z.enum(MARKETING_LOGO_USES),
  smallest: text(1, 120),
  largest: text(1, 120),
});

const Reference = z.strictObject({
  mark: text(1, 160),
  category: text(1, 120),
  learn: marketingProse(400),
  avoid: marketingProse(400),
});

const Colour = z.strictObject({
  name: text(1, 80),
  value: text(1, 80),
  ownedBy: z.enum(["client", "none"]),
});

const Source = z.strictObject({ source: text(1, 300), date: IsoDate });

/** One Arabic line and the two dated public uses that attest it (4cx). */
const Attested = z.strictObject({
  line: text(1, 200),
  sources: marketingTable(Source, { min: 2 }),
});

const Arabic = marketingOptionalSection({
  attested: marketingTable(Attested, { min: 1 }),
  pairing: marketingProse(600),
});

const CLAIMS = /\b(registrable|cleared|unique|guaranteed|available)\b/i;

const TradeMark = marketingSection({
  searchedBy: z.literal("client"),
  note: marketingProse(800),
}).refine((t) => /not legal advice/i.test(t.note) && !CLAIMS.test(t.note), {
  path: ["note"],
  message: "the note says it is not legal advice and claims no clearance",
});

/** The body of a logo brief, one key per template section. */
export const MarketingLogoBriefBody = z.strictObject({
  business: marketingProse(1200),
  names: Names,
  uses: marketingTable(Use, { min: 1 }),
  references: marketingTable(Reference, { min: 6, max: 10 }),
  colours: marketingTable(Colour),
  constraints: marketingProse(1200),
  arabic: Arabic,
  checkPlan: marketingTable(MarketingCheckRow, { min: 1 }),
  tradeMark: TradeMark,
}).superRefine((b, ctx) => {
  const ar = "attested" in b.arabic;
  const named = typeof b.names.arabic === "string";
  if (named && !ar) {
    ctx.addIssue({ code: "custom", path: ["arabic"],
      message: "an Arabic name needs its attested usage" });
  }
});
export type MarketingLogoBriefBody = z.infer<typeof MarketingLogoBriefBody>;

/** The whole logo brief: frame and body. */
export const MarketingLogoBrief =
  marketingArtifact("logo-brief", MarketingLogoBriefBody);
export type MarketingLogoBrief = z.infer<typeof MarketingLogoBrief>;

/** Template heading -> body key. */
export const MARKETING_LOGO_BRIEF_SECTIONS = {
  "The business": "business",
  "Names": "names",
  "Where the mark is used": "uses",
  "Reference marks": "references",
  "Colours the client owns": "colours",
  "Constraints": "constraints",
  "Arabic": "arabic",
  "Check plan": "checkPlan",
  "Trade mark note": "tradeMark",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LOGO_BRIEF_HEADER = [] as const;
