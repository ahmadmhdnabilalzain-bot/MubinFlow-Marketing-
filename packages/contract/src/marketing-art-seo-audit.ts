import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeasure,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStrand, marketingHasEveryStrand } from "./marketing-strands";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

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
  hosts: z.array(text(1, 200)).min(1),
  platform: text(1, 80),
  languages: z.array(text(1, 80)).min(1),
  sections: z.array(text(1, 80)).min(1),
  dataUsed: marketingTable(DataUsed, { min: 1 }),
  notSeen: z.array(text(1, 200)),
  whyNotSeen: z.array(text(1, 300)),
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

const Cell = marketingKnown(MarketingMeasure);
const BaselineRow = z.strictObject({
  measure: z.enum(MEASURES),
  last3Months: Cell,
  last12Months: Cell,
  sourceReport: text(1, 120),
});

const FindingId = z.string().regex(/^F-\d{2}$/);

const Finding = z.strictObject({
  id: FindingId,
  strand: MarketingStrand,
  finding: text(1, 200),
  urlsAffected: MarketingMeasure,
  shareOfSite: MarketingMeasure,
  priority: MarketingMeasure,
});

const Fix = z.strictObject({
  id: FindingId,
  fix: text(1, 300),
  owner: MarketingAgentId,
  effort: MarketingMeasure,
});

const EffectRow = z.strictObject({
  id: FindingId,
  effect: text(1, 200),
  confidence: z.enum(["high", "medium", "low"]),
});

const Evidence = z.strictObject({
  id: FindingId,
  sampleUrls: z.array(text(1, 200)).min(1).max(3),
  shownBy: text(1, 300),
});

const Findings = marketingSection({
  findings: marketingTable(Finding, { min: 1 }),
  fixes: marketingTable(Fix, { min: 1 }),
  effectAndConfidence: marketingTable(EffectRow, { min: 1 }),
  evidence: marketingTable(Evidence, { min: 1 }),
});

/** One strand of the search service: its checks, rating and report line. */
const StrandRow = z.strictObject({
  strand: MarketingStrand,
  rating: Rating,
  checksRun: text(1, 400),
  notRead: text(1, 300),
  reportLine: text(1, 300),
});

const Appendix = marketingSection({
  crawlUserAgent: text(1, 120),
  crawlRenderingMode: z.enum(["raw", "rendered", "both"]),
  crawlLimits: z.strictObject({
    depth: z.number().int().min(1),
    maxUrls: z.number().int().min(1),
  }),
  exportsSaved: marketingTable(z.strictObject({
    file: boundedText(1, MARKETING_PATH_CHARS, "path"),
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
  strands: marketingTable(StrandRow, { min: 5, max: 5 }),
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
    const want = r.measure === "non-brand-share" ? "percent" : "count";
    for (const key of ["last3Months", "last12Months"] as const) {
      const c = r[key];
      if ("unit" in c && c.unit !== want) {
        ctx.addIssue({ code: "custom",
          path: ["body", "baseline", i, key, "unit"],
          message: `${r.measure} is a ${want}` });
      }
    }
  });
  if (!marketingHasEveryStrand(doc.body.strands)) {
    ctx.addIssue({ code: "custom", path: ["body", "strands"],
      message: "one row for each of SEO, GEO, AEO, AIO and SXO" });
  }
  const ids = findings.findings.map((f) => f.id).sort().join();
  for (const key of ["fixes", "effectAndConfidence", "evidence"] as const) {
    const got = findings[key].map((f) => f.id).sort().join();
    if (got !== ids) {
      ctx.addIssue({ code: "custom", path: ["body", "findings", key],
        message: "one row for each finding, with the same ids" });
    }
  }
  findings.evidence.forEach((e, i) => {
    const f = findings.findings.find((x) => x.id === e.id);
    const want = Math.min(3, f?.urlsAffected.value ?? 3);
    if (f && e.sampleUrls.length !== want) {
      ctx.addIssue({ code: "custom", message: `${want} sample URLs`,
        path: ["body", "findings", "evidence", i, "sampleUrls"] });
    }
  });
});
export type MarketingSeoAudit = z.infer<typeof MarketingSeoAudit>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_SEO_AUDIT_SECTIONS = {
  "Scope and context": "scopeAndContext",
  "Verdict": "verdict",
  "Baseline": "baseline",
  "Findings": "findings",
  "Strands": "strands",
  "Quick wins": "quickWins",
  "Not an issue": "notAnIssue",
  "Appendix": "appendix",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SEO_AUDIT_HEADER = [] as const;
