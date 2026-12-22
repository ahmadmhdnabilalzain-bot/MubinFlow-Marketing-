import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingHasArabic } from "./marketing-fields-b5";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStrand } from "./marketing-strands";
import { MARKETING_URL_CHARS, boundedText } from "./marketing-bounds";

const ChangeId = z.string().regex(/^CR-\d{2}$/);

const Change = z.strictObject({
  id: ChangeId,
  strand: MarketingStrand,
  page: text(1, 200),
  change: text(1, 200),
  priority: z.number().int().min(1),
  effort: MarketingMeasure,
});

const Field = z.strictObject({
  changeId: ChangeId,
  field: z.enum([
    "title", "description", "h1", "body", "canonical", "robots",
    "internal-links", "structured-data", "alt-text",
  ]),
  current: text(1, 300),
  new: text(1, 300),
  reason: text(1, 300).regex(/[A-Z]{1,2}-?\d/),
  pairedUrl: boundedText(1, MARKETING_URL_CHARS, "url").optional(),
  gloss: text(1, 300).optional(),
}).superRefine((f, ctx) => {
  if (!marketingHasArabic(f.new)) return;
  for (const key of ["pairedUrl", "gloss"] as const) {
    if (f[key] === undefined) {
      ctx.addIssue({ code: "custom", path: [key],
        message: "an Arabic change names the paired URL and its gloss" });
    }
  }
});

const Scope = marketingSection({
  changeSetId: z.string().regex(/^CS-\d{2}$/),
  site: text(1, 200),
  classes: z.array(z.enum([
    "content", "template", "redirect", "robots", "indexing",
    "structured-data", "speed",
  ])).min(1),
  answers: z.strictObject({
    findings: z.array(z.string().regex(/^F-\d{2}$/)),
    clusters: z.array(z.string().regex(/^[A-Z]-?\d+$/)),
  }),
  plannedLaunch: IsoDate,
  appliedBy: MarketingAgentId,
  testOrRollout: z.enum(["test", "rollout-with-monitoring"]),
});

const Rules = marketingSection({
  pattern: z.array(text(1, 300)).min(1),
  fieldsDrawnOn: z.array(text(1, 80)).min(1),
  samples: z.array(text(1, 200)).length(5),
  edgeCases: z.array(text(1, 300)).min(1),
});

const Redirect = z.strictObject({
  oldUrl: boundedText(1, MARKETING_URL_CHARS, "url"),
  newUrl: boundedText(1, MARKETING_URL_CHARS, "url"),
  status: z.union([z.literal(301), z.literal(308)]),
  reason: text(1, 200),
});

const Checks = marketingSection({
  checks: text(1, 300),
  checksRunBy: MarketingAgentId,
  rollback: text(1, 300),
  rollbackDecidedBy: MarketingOwner,
});

const Excluded = z.strictObject({
  from: IsoDate,
  to: IsoDate,
  note: text(1, 200).optional(),
});

const Measurement = marketingSection({
  metric: text(1, 200),
  comparisonSet: text(1, 200),
  windowStart: IsoDate,
  windowEnd: IsoDate,
  excludedDates: z.union([z.literal("none"), marketingTable(Excluded, {
    min: 1 })]),
  keepIf: marketingProse(400),
  reverseIf: marketingProse(400),
  ifInconclusive: marketingProse(300),
}).superRefine((m, ctx) => {
  if (m.windowEnd < m.windowStart) {
    ctx.addIssue({ code: "custom", path: ["windowEnd"],
      message: "the window ends on or after its start" });
  }
});

/** One strand the change set touches: its checks and its report line. */
const StrandRow = z.strictObject({
  strand: MarketingStrand,
  changeIds: z.array(ChangeId).min(1),
  checkBefore: text(1, 300),
  checkAfter: text(1, 300),
  reportLine: text(1, 300),
});

/** The body of the SEO change set, one key per template section. */
export const MarketingSeoChangeSetBody = z.strictObject({
  scopeAndPurpose: Scope,
  changes: marketingTable(Change, { min: 1 }),
  strands: marketingTable(StrandRow, { min: 1, max: 5 }),
  fieldChanges: marketingTable(Field, { min: 1 }),
  templateRules: Rules,
  redirects: z.union([
    marketingTable(Redirect, { min: 1 }),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
  doNotTouch: marketingTable(z.strictObject({
    page: text(1, 200),
    why: text(1, 300),
  })),
  checksAndRollback: Checks,
  measurement: Measurement,
});
export type MarketingSeoChangeSetBody =
  z.infer<typeof MarketingSeoChangeSetBody>;

/** The whole SEO change set: frame and body. */
export const MarketingSeoChangeSet = marketingArtifact(
  "seo-change-set", MarketingSeoChangeSetBody,
).superRefine((doc, ctx) => {
  const { changes, fieldChanges, redirects } = doc.body;
  const ids = changes.map((c) => c.id);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["body", "changes"],
      message: "each change id appears once" });
  }
  fieldChanges.forEach((f, i) => {
    if (!ids.includes(f.changeId)) {
      ctx.addIssue({ code: "custom", message: "a change of the list",
        path: ["body", "fieldChanges", i, "changeId"] });
    }
  });
  const { strands } = doc.body;
  const named = strands.map((r) => r.strand);
  if (new Set(named).size !== named.length) {
    ctx.addIssue({ code: "custom", path: ["body", "strands"],
      message: "each strand appears once" });
  }
  changes.forEach((c, i) => {
    const row = strands.find((r) => r.strand === c.strand);
    if (row === undefined || !row.changeIds.includes(c.id)) {
      ctx.addIssue({ code: "custom", path: ["body", "changes", i, "strand"],
        message: "a strand row of Strands lists the change" });
    }
  });
  strands.forEach((r, i) => r.changeIds.forEach((id, j) => {
    if (!ids.includes(id)) {
      ctx.addIssue({ code: "custom",
        path: ["body", "strands", i, "changeIds", j],
        message: "a change of the list" });
    }
  }));
  if (!Array.isArray(redirects)) return;
  const olds = new Set(redirects.map((r) => r.oldUrl));
  redirects.forEach((r, i) => {
    if (olds.has(r.newUrl)) {
      ctx.addIssue({ code: "custom", message: "one hop only",
        path: ["body", "redirects", i, "newUrl"] });
    }
  });
});
export type MarketingSeoChangeSet = z.infer<typeof MarketingSeoChangeSet>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_SEO_CHANGE_SET_SECTIONS = {
  "Scope and purpose": "scopeAndPurpose",
  "Changes": "changes",
  "Strands": "strands",
  "Field changes": "fieldChanges",
  "Template rules": "templateRules",
  "Redirects": "redirects",
  "Do not touch": "doNotTouch",
  "Checks and rollback": "checksAndRollback",
  "Measurement": "measurement",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SEO_CHANGE_SET_HEADER = [] as const;
