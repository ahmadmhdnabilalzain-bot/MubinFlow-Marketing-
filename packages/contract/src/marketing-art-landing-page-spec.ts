import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingRef,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Action = z.enum(["whatsapp", "call", "form", "booking", "purchase"]);
const Tr = z.strictObject({ language: Lang, text: marketingProse(500) });

const Purpose = marketingSection({
  offer: text(1, 300),
  audience: text(1, 300),
  mainAction: z.strictObject({ label: text(1, 160), type: Action }),
  secondaryActions: marketingTable(
    z.strictObject({ label: text(1, 160), type: Action })),
  trafficSource: marketingProse(600),
  successMeasure: z.strictObject({
    macroConversion: marketingProse(600),
    targetRate: marketingKnown(z.strictObject({
      rate: MarketingMeasure,
      basis: text(1, 300),
    })),
  }),
  leadQualityGate: MarketingMeasure,
  basisForGate: marketingProse(500),
});

const Match = marketingSection({
  adPromises: marketingTable(z.strictObject({
    language: Lang,
    ad: marketingProse(500),
    pageHeadline: marketingProse(500),
  }), { min: 1 }),
  firstScreenPromise: marketingProse(500),
  variantPages: marketingProse(800),
});

const Section = z.strictObject({
  name: text(1, 120),
  visitorQuestion: text(1, 200),
  content: marketingProse(800),
  owner: MarketingOwner,
  componentNotes: text(1, 300),
});

const Words = z.strictObject({
  text: text(1, 200),
  maxWords: z.number().int().min(1),
});

const First = marketingSection({
  headline: z.strictObject({ english: Words, arabic: Words }),
  supportLine: Words,
  mainAction: marketingProse(500),
  proofElement: text(1, 300),
  image: marketingProse(500),
  /** The picture is made by a model: `piece-is-generated`, as a
   * calendar slot declares it. It starts the page's generation plan. */
  declares: z.array(z.literal("piece-is-generated")).optional(),
  visibleWithoutScrolling: z.array(text(1, 120)).min(1),
});

const Cell = marketingOrNotApplicable(marketingKnown(text(1, 200)));

const Proof = marketingSection({
  proofItems: marketingTable(z.strictObject({
    item: text(1, 300),
    where: text(1, 200),
    source: text(1, 200),
    clientApproval: Cell,
  }), { min: 1 }),
  localTrustSignals: z.strictObject({
    licenceLine: marketingProse(500),
    contact: marketingProse(500),
    paymentMethods: marketingKnown(text(1, 300)),
  }),
});

const Form = marketingSection({
  fields: marketingTable(z.strictObject({
    name: text(1, 120),
    type: text(1, 80),
    required: z.boolean(),
    why: text(1, 300),
  }), { min: 1 }),
  phoneFieldRules: marketingProse(600),
  whatsapp: z.strictObject({
    link: text(1, 200),
    prefill: marketingTable(Tr, { min: 1 }),
  }),
  callRoute: z.strictObject({ telLink: text(1, 200), hours: text(1, 200) }),
  bookingWidget: marketingOrNotApplicable(text(1, 300)),
  validationAndErrorText: marketingTable(Tr, { min: 1 }),
  replyPromise: z.strictObject({
    by: text(1, 120),
    minutes: MarketingMeasure,
  }),
  thankYou: marketingTable(Tr, { min: 1 }),
  consentLine: z.strictObject({
    wording: marketingProse(500),
    link: text(1, 200),
  }),
});

const Bilingual = marketingSection({
  languagesShipped: marketingProse(500),
  switchPlacement: marketingProse(500),
  mirroredLayoutRules: marketingProse(800),
  numerals: text(1, 300),
  arabicCopySource: marketingProse(600),
  fonts: z.strictObject({
    families: marketingProse(300),
    weight: MarketingMeasure,
  }),
  inputHandling: marketingProse(500),
});

const Tech = marketingSection({
  pageWeightBudget: marketingProse(1500),
  events: z.strictObject({
    plan: MarketingRef,
    names: z.array(text(1, 60)).min(1),
  }),
  consentHandling: z.strictObject({ plan: MarketingRef }),
  accessibility: marketingProse(500),
  noPopups: text(1, 300),
});

const Compliance = marketingSection({
  claimsNeedingSigner: marketingProse(800),
  legalText: marketingProse(800),
  priceAndVat: marketingProse(600),
  contentNotAllowed: z.strictObject({
    content: marketingProse(500),
    reason: marketingProse(500),
  }),
  compliancePackFile: text(1, 300),
});

const Launch = marketingSection({
  qaSteps: marketingProse(600),
  launchDate: IsoDate,
  pageRelease: z.strictObject({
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
