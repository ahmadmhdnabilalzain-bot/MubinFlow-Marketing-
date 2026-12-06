import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingRef,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Purpose = marketingSection({
  offer: text(1, 300),
  audience: text(1, 300),
  mainAction: z.strictObject({
    label: text(1, 160),
    type: z.enum(["whatsapp", "call", "form", "booking", "purchase"]),
  }),
  trafficSource: marketingProse(600),
  successMeasure: z.strictObject({
    macroConversion: marketingProse(600),
    targetRate: marketingKnown(z.strictObject({
      rate: MarketingMeasure,
      basis: text(1, 300),
    })),
    leadQualityGate: MarketingMeasure,
  }),
});

const Match = marketingSection({
  adPromises: marketingTable(z.strictObject({
    language: Lang,
    ad: marketingProse(500),
    firstScreenPromise: marketingProse(500),
  }), { min: 1 }),
  variantPages: marketingProse(800),
});

const Section = z.strictObject({
  name: text(1, 120),
  visitorQuestion: text(1, 200),
  content: marketingProse(800),
  owner: MarketingOwner,
  componentNotes: text(1, 300),
});

const First = marketingSection({
  headline: text(1, 200),
  supportLine: text(1, 200),
  mainAction: marketingProse(500),
  proofElement: text(1, 300),
  image: marketingProse(500),
  visibleWithoutScrolling: z.array(text(1, 120)).min(1),
});

const ProofItem = z.strictObject({
  item: text(1, 300),
  where: text(1, 200),
  source: text(1, 200),
  clientApprovalBy: marketingKnown(MarketingOwner),
});

const Proof = marketingSection({
  proofItems: marketingTable(ProofItem, { min: 1 }),
  localTrustSignals: marketingProse(800),
});

const Field = z.strictObject({
  name: text(1, 120),
  type: text(1, 80),
  required: z.boolean(),
  why: text(1, 300),
});

const Form = marketingSection({
  fields: marketingTable(Field, { min: 1 }),
  phoneField: marketingProse(600),
  whatsapp: z.strictObject({
    link: text(1, 200),
    prefill: marketingTable(z.strictObject({
      language: Lang,
      text: text(1, 300),
    }), { min: 1 }),
  }),
  callRoute: text(1, 300),
  bookingWidget: text(1, 300),
  validation: text(1, 300),
  errorText: text(1, 300),
  thankYou: marketingProse(600),
});

const Bilingual = marketingSection({
  languages: text(1, 300),
  switchPlacement: marketingProse(500),
  mirroredLayout: marketingProse(800),
  numerals: text(1, 300),
  fonts: text(1, 300),
  arabicCopySource: marketingProse(600),
});

const Tech = marketingSection({
  pageWeightBudget: marketingProse(1500),
  events: z.strictObject({
    plan: MarketingRef,
    names: z.array(text(1, 60)).min(1),
  }),
  accessibility: marketingProse(500),
  noPopups: text(1, 300),
});

const Compliance = marketingSection({
  claimsNeedingSigner: marketingProse(800),
  legalText: marketingProse(800),
  priceAndVat: marketingProse(600),
  compliancePackFile: text(1, 300),
});

const Launch = marketingSection({
  qaSteps: marketingProse(600),
  launchDate: IsoDate,
  release: z.strictObject({
    by: text(1, 160),
    level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  }),
  rollbackCondition: marketingProse(600),
  firstTest: marketingProse(800),
});

/** The body of the landing page spec, one key per template section. */
export const MarketingLandingPageSpecBody = z.strictObject({
  purpose: Purpose,
  messageMatch: Match,
  pageStructure: marketingTable(Section, { min: 1 }),
  firstScreen: First,
  proofAndTrust: Proof,
  formAndContactRoute: Form,
  bilingualAndRtl: Bilingual,
  technicalRequirements: Tech,
  complianceAndClientApproval: Compliance,
  launchAndTestPlan: Launch,
});
export type MarketingLandingPageSpecBody =
  z.infer<typeof MarketingLandingPageSpecBody>;

/** The whole landing page spec: frame and body. */
export const MarketingLandingPageSpec =
  marketingArtifact("landing-page-spec", MarketingLandingPageSpecBody);
export type MarketingLandingPageSpec =
  z.infer<typeof MarketingLandingPageSpec>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_LANDING_PAGE_SPEC_SECTIONS = {
  "Purpose": "purpose",
  "Message match": "messageMatch",
  "Page structure": "pageStructure",
  "First screen": "firstScreen",
  "Proof and trust": "proofAndTrust",
  "Form and contact route": "formAndContactRoute",
  "Bilingual and RTL": "bilingualAndRtl",
  "Technical requirements": "technicalRequirements",
  "Compliance and client approval": "complianceAndClientApproval",
  "Launch and test plan": "launchAndTestPlan",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LANDING_PAGE_SPEC_HEADER = [] as const;
