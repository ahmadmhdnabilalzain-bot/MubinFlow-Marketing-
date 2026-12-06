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

const Colour = z.strictObject({
  role: z.enum(["core", "neutral", "accent"]),
  name: text(1, 60),
  hex: z.string().regex(/^[0-9A-F]{6}$/),
  rgb: marketingKnown(text(1, 60)),
  cmyk: marketingKnown(text(1, 60)),
  pantone: marketingKnown(text(1, 60)),
});

const Family = z.strictObject({
  script: z.enum(["latin", "arabic"]),
  family: text(1, 120),
  licence: marketingProse(300),
});

const Reference = z.array(text(1, 300)).min(1);

const PurposeAndPersonality = marketingSection({
  purpose: text(1, 300),
  traits: marketingTable(Trait, { min: 3, max: 3 }),
  positioningLine: text(1, 300),
});

const LogoSystem = marketingSection({
  versions: Reference,
  clearSpace: text(1, 300),
  minimumSizes: Reference,
  colourVersions: Reference,
  misuse: z.array(text(1, 300)).length(5),
  files: Reference,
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
  }), { min: 1 }),
  bannedPairs: Reference,
});

const Typography = marketingSection({
  families: marketingTable(Family, { min: 2 }),
  sizesAndLineHeights: marketingProse(1000),
  weightPairs: text(1, 300),
  digitsRule: text(1, 300),
  arabicTracking: text(1, 300),
});

const Layout = marketingSection({
  grid: text(1, 200),
  margins: text(1, 200),
  alignment: text(1, 300),
  rtlMirroring: text(1, 400),
  safeZones: marketingProse(600),
});

const Imagery = marketingSection({
  subjects: marketingProse(600),
  light: text(1, 300),
  framing: text(1, 300),
  authenticity: text(1, 300),
  references: Reference,
  antiReferences: Reference,
  consentRules: text(1, 400),
});

const MotionAndSound = marketingSection({
  principle: text(1, 200),
  timings: text(1, 300),
  logoAnimation: text(1, 300),
  sonicAsset: text(1, 300),
  subtitleRules: text(1, 300),
});

const Voice = marketingSection({
  traits: marketingTable(Trait, { min: 3, max: 3 }),
  toneDial: text(1, 300),
  messageHierarchy: marketingProse(600),
  proofBank: Reference,
  wordsToUse: z.array(text(1, 60)).min(1),
  wordsToAvoid: z.array(text(1, 60)).min(1),
  arabicSamples: marketingTable(z.strictObject({
    arabic: text(1, 300),
    gloss: text(1, 300),
  }), { min: 1 }),
});

const Templates = marketingSection({
  lockedTemplates: z.array(text(1, 200)).min(1),
  mockUps: marketingProse(600),
});

const Rights = marketingSection({
  fontLicences: marketingProse(500),
  stockPolicy: text(1, 300),
  musicSource: text(1, 300),
  consentRules: marketingProse(500),
  fileHolder: marketingKnown(text(1, 200)),
});

const Governance = marketingSection({
  signOffs: marketingProse(600),
  turnaroundDays: marketingKnown(z.number().int().min(1)),
  versionRules: marketingKnown(text(1, 300)),
  contact: marketingKnown(text(1, 200)),
  changeLog: text(1, 300),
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
