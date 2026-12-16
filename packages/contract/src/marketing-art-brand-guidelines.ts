import { z } from "zod";
import { text } from "./primitives";
import {
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Trait = z.strictObject({ is: text(1, 80), not: text(1, 80) });
const Lines = z.array(text(1, 300)).min(1);
const WithReason = marketingTable(z.strictObject({
  reference: text(1, 200),
  reason: text(1, 200),
}), { min: 5, max: 5 });

const Colour = z.strictObject({
  name: text(1, 60),
  role: z.enum(["core", "neutral", "accent"]),
  hex: z.string().regex(/^[0-9A-F]{6}$/),
  rgb: text(1, 60),
  cmyk: text(1, 60),
  pantone: marketingKnown(text(1, 60)),
  use: text(1, 200),
});

const PurposeAndPersonality = marketingSection({
  purpose: text(1, 300),
  traits: marketingTable(Trait, { min: 3, max: 3 }),
  positioningLine: text(1, 300),
  /** An approved line stays in the sheet as a candidate; it is no
   * verbatim rule for every landing concept (LEDGER 4ll). */
  positioningLineUse: z.literal("candidate").optional(),
  /** Who made each element: the client brought it, or the agency made it. */
  provenance: marketingTable(z.strictObject({
    element: text(1, 120),
    madeBy: z.enum(["client", "agency"]),
    note: text(1, 300),
  }), { min: 1 }),
});

const LogoSystem = marketingSection({
  versions: Lines,
  scripts: marketingProse(800),
  clearSpace: text(1, 300),
  minimumSizes: marketingTable(z.strictObject({
    version: text(1, 80),
    digital: text(1, 60),
    print: text(1, 60),
  }), { min: 1 }),
  colourVersions: Lines,
  fileList: Lines,
  misuseExamples: z.array(text(1, 300)).length(5),
});

const DistinctiveAssets = marketingSection({
  assets: marketingTable(z.strictObject({
    asset: text(1, 200),
    rule: text(1, 300),
  }), { min: 2, max: 3 }),
  testResult: marketingProse(600),
});

const Colours = marketingSection({
  colours: marketingTable(Colour, { min: 3 }),
  proportion: text(1, 200),
  contrast: marketingTable(z.strictObject({
    pair: text(1, 120),
    ratio: z.number().min(1).max(21),
    rule: text(1, 200),
  }), { min: 1 }),
  bannedPairs: marketingTable(z.strictObject({
    pair: text(1, 200),
    reason: text(1, 300),
  })),
  cmykBasis: marketingProse(400),
});

const Typography = marketingSection({
  families: marketingTable(z.strictObject({
    script: z.enum(["latin", "arabic"]),
    family: text(1, 120),
    licence: marketingProse(300),
  }), { min: 2 }),
  weightPairs: text(1, 300),
  sizes: marketingProse(1000),
  lineHeights: text(1, 200),
  digitsRule: text(1, 300),
  tracking: text(1, 300),
});

const Layout = marketingSection({
  grid: text(1, 200),
  margins: text(1, 200),
  alignment: text(1, 300),
  rtlMirroring: text(1, 400),
  safeZones: marketingKnown(marketingProse(600)),
});

const Imagery = marketingSection({
  subjects: marketingProse(600),
  authenticity: text(1, 300),
  light: text(1, 300),
  colourGrade: text(1, 200),
  framing: text(1, 300),
  imageryRule: text(1, 300),
  references: WithReason,
  antiReferences: WithReason,
  consentForms: text(1, 400),
});

const MotionAndSound = marketingSection({
  principle: text(1, 200),
  timings: text(1, 400),
  logoAnimation: text(1, 300),
  sonicAsset: text(1, 300),
  subtitleRules: text(1, 300),
});

const Voice = marketingSection({
  traits: marketingTable(Trait, { min: 3, max: 3 }),
  toneDial: text(1, 300),
  messagePillars: marketingTable(z.strictObject({
    pillar: text(1, 80),
    benefit: text(1, 200),
  }), { min: 1 }),
  proofBank: Lines,
  englishSample: text(1, 300),
  arabicSample: z.strictObject({
    arabic: text(1, 300),
    gloss: text(1, 300),
  }),
  wordsToUse: z.array(text(1, 60)).min(1),
  wordsToAvoid: z.array(text(1, 60)).min(1),
});

const Templates = marketingSection({
  lockedTemplates: Lines,
  mockUps: marketingProse(600),
});

const Rights = marketingSection({
  fontLicences: marketingProse(500),
  stockPolicy: text(1, 300),
  musicSource: text(1, 300),
  consentRules: marketingProse(500),
  fileHolder: marketingProse(300),
});

const Governance = marketingSection({
  signOff: marketingProse(600),
  turnaroundDays: z.number().int().min(1),
  versionRules: text(1, 300),
  contact: text(1, 200),
  changeLog: text(1, 300),
  spotCheck: text(1, 200),
  clientApprovalOfNewDirections: text(1, 200),
});

/** The body of the brand identity guidelines, one key per section. */
export const MarketingBrandGuidelinesBody = z.strictObject({
  purposeAndPersonality: PurposeAndPersonality,
  logoSystem: LogoSystem,
  distinctiveAssets: DistinctiveAssets,
  colour: Colours,
  typography: Typography,
  layout: Layout,
  imagery: Imagery,
  motionAndSound: MotionAndSound,
  voiceAndMessaging: Voice,
  templatesAndApplications: Templates,
  rights: Rights,
  governance: Governance,
});
export type MarketingBrandGuidelinesBody =
  z.infer<typeof MarketingBrandGuidelinesBody>;

/** The whole brand guidelines document: frame and body. */
export const MarketingBrandGuidelines =
  marketingArtifact("brand-guidelines", MarketingBrandGuidelinesBody);
export type MarketingBrandGuidelines =
  z.infer<typeof MarketingBrandGuidelines>;

/** Template heading -> body key. */
export const MARKETING_BRAND_GUIDELINES_SECTIONS = {
  "Purpose and personality": "purposeAndPersonality",
  "Logo system": "logoSystem",
  "Distinctive assets": "distinctiveAssets",
  "Colour": "colour",
  "Typography": "typography",
  "Layout": "layout",
  "Imagery": "imagery",
  "Motion and sound": "motionAndSound",
  "Voice and messaging": "voiceAndMessaging",
  "Templates and applications": "templatesAndApplications",
  "Rights": "rights",
  "Governance": "governance",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_BRAND_GUIDELINES_HEADER = [] as const;
