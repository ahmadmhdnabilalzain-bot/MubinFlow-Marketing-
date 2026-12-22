import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingHash } from "./marketing-product-ids";
import {
  MarketingCasePointer,
  checkBuiltFrom,
} from "./marketing-attention-case";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

const REQUIRED_REFS = ["creative-brief", "creative-direction",
  "brand-guidelines"];

const File = z.strictObject({
  assetId: boundedText(1, 60, "id"),
  fileName: boundedText(1, MARKETING_PATH_CHARS, "path"),
  mediaType: z.enum(["image", "carousel", "video", "thumbnail", "layout",
    "document"]),
  ratioSize: text(1, 80),
  /** The hash of a file the host rendered for the piece, if it was. */
  fileHash: MarketingHash.optional(),
});

const Summary = marketingSection({
  job: marketingProse(500),
  messageAndAction: marketingProse(300).refine(
    (s) => s.split(/\s+/).length <= 20,
    { message: "the message and the action take 20 words or fewer" }),
  limits: marketingProse(500),
  register: marketingSection({
    style: z.enum(["polished", "creator-style"]),
    reasoning: text(1, 300),
  }),
  thumbStopDevice: marketingSection({
    device: text(1, 300),
    reasoning: text(1, 300),
  }),
});

const Assets = marketingSection({
  files: marketingTable(File, { min: 1 }),
  formatAndWeight: text(1, 300),
  languages: z.array(Lang).min(1),
  altText: marketingTable(z.strictObject({
    lang: Lang,
    text: text(1, 400),
  }), { min: 1 }),
});

const Variation = marketingSection({
  hypothesis: marketingProse(600),
  variants: marketingTable(z.strictObject({
    creativeId: boundedText(1, 60, "id"),
    variable: text(1, 120),
    value: text(1, 200),
  }), { min: 1 }),
  metric: marketingSection({
    number: text(1, 300),
    readBy: MarketingAgentId,
  }),
});

const Spec = marketingSection({
  canvasAndGrid: marketingProse(600),
  type: marketingProse(800),
  colour: marketingSection({
    swatches: marketingTable(z.strictObject({
      token: boundedText(1, 60, "id"),
      hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    }), { min: 1 }),
    pairs: marketingTable(z.strictObject({
      foreground: text(1, 60),
      background: text(1, 60),
      ratio: z.number().min(1),
    })),
  }),
  imagery: marketingProse(600),
  spacingAndMotion: marketingProse(600),
  arabic: marketingProse(1200),
});

const RightsRow = z.strictObject({
  item: text(1, 200),
  source: text(1, 200),
  licenceType: text(1, 120),
  holder: text(1, 120),
  limits: text(1, 300),
  date: IsoDate,
  proof: marketingKnown(text(1, 200)),
});

const AiLog = z.strictObject({
  tool: text(1, 120),
  model: text(1, 120),
  plan: text(1, 120),
  date: IsoDate,
  prompt: marketingProse(1500),
  settings: text(1, 300),
  referenceIds: z.array(boundedText(1, 120, "id")),
  edits: marketingProse(600),
  disclosureLabels: z.array(text(1, 120)),
  contentCredentialsKept: z.boolean(),
});

const Kind = marketingOrNotApplicable(marketingTable(RightsRow, { min: 1 }));

const Rights = marketingSection({
  photosDataAndOwnMaterial: Kind,
  stockImages: Kind,
  fonts: Kind,
  iconsAndIllustrations: Kind,
  musicAndFootage: Kind,
  templates: Kind,
  aiOutput: z.union([AiLog, z.strictObject({ notApplicable: text(1, 300) })]),
});

const Checks = marketingSection({
  preHandoffChecklist: marketingProse(600),
  claimsCleared: marketingProse(600),
  specPagesRead: marketingSection({
    platformSpecs: marketingTable(z.strictObject({
      file: boundedText(1, MARKETING_PATH_CHARS, "path"),
      date: IsoDate,
    })),
    livePages: marketingOrNotApplicable(marketingTable(z.strictObject({
      url: z.url(),
      date: IsoDate,
    }), { min: 1 })),
  }),
});

const Change = z.strictObject({
  version: z.number().int().min(1),
  date: IsoDate,
  change: text(1, 300),
  askedBy: MarketingOwner,
});

/** The body of a design deliverable, one key per template section. */
export const MarketingDesignDeliverableBody = z.strictObject({
  summary: Summary,
  attentionCase: MarketingCasePointer,
  assets: Assets,
  variationMatrix: Variation,
  designSpecification: Spec,
  rights: Rights,
  checks: Checks,
  changelog: marketingTable(Change, { min: 1 }),
});
export type MarketingDesignDeliverableBody =
  z.infer<typeof MarketingDesignDeliverableBody>;

/** The whole design deliverable: frame and body. */
export const MarketingDesignDeliverable = marketingArtifact(
  "design-deliverable", MarketingDesignDeliverableBody,
).superRefine((doc, ctx) => {
  checkBuiltFrom(doc, doc.body.attentionCase.caseOf, ctx,
    ["body", "attentionCase", "caseOf"]);
  const have = doc.envelope.builtFrom.map((r) => r.artifact);
  for (const need of REQUIRED_REFS) {
    if (!have.includes(need as never)) {
      ctx.addIssue({ code: "custom", path: ["envelope", "builtFrom"],
        message: `a design deliverable is built from a ${need}` });
    }
  }
});
export type MarketingDesignDeliverable =
  z.infer<typeof MarketingDesignDeliverable>;

/** Template heading -> body key. */
export const MARKETING_DESIGN_DELIVERABLE_SECTIONS = {
  "Summary": "summary",
  "Attention case": "attentionCase",
  "Assets": "assets",
  "Variation matrix": "variationMatrix",
  "Design specification": "designSpecification",
  "Rights": "rights",
  "Checks": "checks",
  "Changelog": "changelog",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_DESIGN_DELIVERABLE_HEADER = [] as const;
