import { z } from "zod";
import { Lang, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import {
  MarketingConceptComment,
  MarketingWrittenConcept,
  MarketingConceptReview,
  checkConceptReview,
  checkConceptLoop,
} from "./marketing-landing-concepts";

const Page = z.strictObject({
  page: text(1, 80),
  purpose: text(1, 200),
  mainSections: text(1, 300),
  languages: z.array(Lang).min(1),
  visitorAction: text(1, 200),
});

const Idea = marketingSection({
  bigIdea: marketingProse(600),
  whyItFits: marketingProse(800),
  swapTest: marketingProse(600),
});

const Look = marketingSection({
  typography: text(1, 300),
  colourUse: marketingTable(z.strictObject({
    name: text(1, 60),
    hex: z.string().regex(/^[0-9A-F]{6}$/),
    use: text(1, 100),
  }), { min: 1 }),
  imagery: marketingProse(600),
  motion: marketingProse(600),
});

const Tone = marketingSection({
  tone: marketingProse(500),
  arabicNote: marketingProse(800),
  never: marketingProse(500),
});

const Visual = marketingSection({
  direction: marketingProse(600),
  threeD: marketingProse(600),
  fallback: text(1, 300),
  weightLimit: text(1, 300),
});

const Business = marketingSection({
  sector: text(1, 120),
  software: z.boolean(),
  reactionWanted: marketingProse(300),
});

/** What the concept writer read and cites: the signed strategy and
 * direction and the product's screens (LEDGER, the signed chain). */
export const MARKETING_CONCEPT_SOURCES = ["marketing-strategy",
  "creative-direction", "product-screen-inventory"] as const;
const SourceRead = z.strictObject({
  source: z.enum(MARKETING_CONCEPT_SOURCES),
  cited: marketingProse(300),
});

/** The body of the website concept, one key per section. */
export const MarketingWebsiteConceptBody = z.strictObject({
  theIdea: Idea,
  business: Business,
  sourcesRead: marketingTable(SourceRead, { min: 3 }),
  lessonsShown: z.array(text(1, 40)).max(5),
  landingConcepts: marketingTable(MarketingWrittenConcept, { min: 1 }),
  conceptComments: marketingTable(MarketingConceptComment),
  conceptReview: MarketingConceptReview,
  pageMap: marketingTable(Page, { min: 1 }),
  lookAndMotion: Look,
  toneAndArabic: Tone,
  visualAndThreeDDirection: Visual,
});
export type MarketingWebsiteConceptBody =
  z.infer<typeof MarketingWebsiteConceptBody>;

/** The whole website concept: frame and body. */
export const MarketingWebsiteConcept = marketingArtifact(
  "website-concept", MarketingWebsiteConceptBody,
).superRefine((doc, ctx) => {
  checkConceptLoop(doc.body.landingConcepts, doc.body.conceptComments,
    doc.body.business.software, ["landingConcepts"], ctx);
  checkConceptReview(doc.body.landingConcepts, doc.body.conceptReview,
    ["signed-off", "released"].includes(doc.envelope.status),
    ["conceptReview"], ctx);
  for (const need of MARKETING_CONCEPT_SOURCES) {
    if (!doc.body.sourcesRead.some((r) => r.source === need)) {
      ctx.addIssue({ code: "custom", path: ["body", "sourcesRead"],
        message: `the concept cites the ${need}` });
    }
  }
  requireBuiltFrom(doc, ctx, ["website-brief", "brand-guidelines",
    "creative-direction"], "a website concept");
});
export type MarketingWebsiteConcept =
  z.infer<typeof MarketingWebsiteConcept>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_CONCEPT_SECTIONS = {
  "The idea": "theIdea",
  "Business": "business",
  "Sources read": "sourcesRead",
  "Lessons shown": "lessonsShown",
  "Landing concepts": "landingConcepts",
  "Concept comments": "conceptComments",
  "Concept review": "conceptReview",
  "Page map": "pageMap",
  "Look and motion": "lookAndMotion",
  "Tone and Arabic": "toneAndArabic",
  "Visual and 3D direction": "visualAndThreeDDirection",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_CONCEPT_HEADER = [] as const;
