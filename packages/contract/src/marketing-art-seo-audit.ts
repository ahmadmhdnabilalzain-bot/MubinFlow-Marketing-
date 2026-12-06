import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeasure,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Rating = z.enum(["red", "amber", "green"]);
const Line = z.strictObject({ rating: Rating, reason: text(1, 400) });

const DataUsed = z.strictObject({
  tool: text(1, 80),
  from: IsoDate,
  to: IsoDate,
}).superRefine((d, ctx) => {
  if (d.to < d.from) {
    ctx.addIssue({ code: "custom", path: ["to"],
      message: "the range ends on or after its start" });
  }
});

const Scope = marketingSection({
  siteAndHosts: z.strictObject({
    hosts: z.array(text(1, 200)).min(1),
    languages: z.array(text(1, 80)).min(1),
    sections: z.array(text(1, 80)).min(1),
  }),
  dataUsed: marketingTable(DataUsed, { min: 1 }),
  notSeen: marketingTable(z.strictObject({
    what: text(1, 200),
    why: text(1, 300),
  })),
});

const Verdict = marketingSection({
  indexing: Line,
  renderingAndSpeed: Line,
  architecture: Line,
  contentAndIntent: Line,
  linksAndTrust: Line,
  biggestConstraint: marketingProse(500),
});

const MEASURES = [
  "organic-clicks", "impressions", "non-brand-share", "indexed-pages",
  "organic-conversions",
] as const;

const Cell = marketingKnown(MarketingQuantity);
const BaselineRow = z.strictObject({
  measure: z.enum(MEASURES),
  last3Months: Cell,
  last12Months: Cell,
  sourceReport: text(1, 120),
});

const Finding = z.strictObject({
  id: z.string().regex(/^F-\d{2}$/),
  finding: text(1, 200),
  urlsAffected: MarketingMeasure,
  shareOfSite: MarketingMeasure,
  priority: MarketingMeasure,
});

const Fix = z.strictObject({
  id: z.string().regex(/^F-\d{2}$/),
  fix: text(1, 300),
  owner: MarketingAgentId,
  effort: MarketingMeasure,
  effect: text(1, 200),
  confidence: z.strictObject({
    level: z.enum(["high", "medium", "low"]),
    judgment: z.boolean().optional(),
  }),
});

const Findings = marketingSection({
  findings: marketingTable(Finding, { min: 1 }),
  fixes: marketingTable(Fix, { min: 1 }),
});

const Appendix = marketingSection({
  crawlSettings: z.strictObject({
    userAgent: text(1, 120),
    renderingMode: text(1, 120),
    limits: text(1, 200),
  }),
  exportsSaved: marketingTable(z.strictObject({
    file: text(1, 120),
    date: IsoDate,
  }), { min: 1 }),
  sourcesCited: z.array(z.string().regex(/^S\d+$/)),
});

/** The body of the SEO audit, one key per template section. */
export const MarketingSeoAuditBody = z.strictObject({
  scopeAndContext: Scope,
  verdict: Verdict,
  baseline: marketingTable(BaselineRow),
  findings: Findings,
  quickWins: marketingTable(z.strictObject({
    page: text(1, 120),
    exactEdit: text(1, 300),
    effort: MarketingMeasure,
  }), { max: 10 }),
  notAnIssue: marketingTable(z.strictObject({
    itemFlagged: text(1, 200),
    checkedHow: text(1, 200),
    whyRejected: text(1, 300),
  })),
  appendix: Appendix,
});
export type MarketingSeoAuditBody = z.infer<typeof MarketingSeoAuditBody>;

/** The whole SEO audit: frame and body. */
export const MarketingSeoAudit = marketingArtifact(
  "seo-audit", MarketingSeoAuditBody,
).superRefine((doc, ctx) => {
  const { baseline, findings } = doc.body;
  const have = baseline.map((r) => r.measure).sort().join();
  if (have !== [...MEASURES].sort().join()) {
    ctx.addIssue({ code: "custom", path: ["body", "baseline"],
      message: "one row for each of the five measures" });
  }
  baseline.forEach((r, i) => {
    const c = r.last3Months;
    const bad = typeof c === "string" || ("unit" in c && c.unit !== "percent");
    if (r.measure === "non-brand-share" && bad) {
      ctx.addIssue({ code: "custom",
        path: ["body", "baseline", i, "last3Months", "unit"],
        message: "the non-brand share is a percentage" });
    }
  });
  const ids = findings.findings.map((f) => f.id).sort().join();
  const fixed = findings.fixes.map((f) => f.id).sort().join();
  if (ids !== fixed) {
    ctx.addIssue({ code: "custom", path: ["body", "findings", "fixes"],
      message: "a fix for each finding, with the same ids" });
  }
});
export type MarketingSeoAudit = z.infer<typeof MarketingSeoAudit>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_SEO_AUDIT_SECTIONS = {
  "Scope and context": "scopeAndContext",
  "Verdict": "verdict",
  "Baseline": "baseline",
  "Findings": "findings",
  "Quick wins": "quickWins",
  "Not an issue": "notAnIssue",
  "Appendix": "appendix",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SEO_AUDIT_HEADER = [] as const;
