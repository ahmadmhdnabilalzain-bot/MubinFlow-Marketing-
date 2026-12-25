// The Conversion Specialist's one check of a built site: every page, in
// every language, leads a visitor to contact or buy. Scope, verdict and
// findings; the creative director signs it.
import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse, marketingSection, marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Scope = marketingSection({
  business: text(1, 300),
  /** The build the pages were read from. */
  build: text(1, 100),
  pages: z.array(text(1, 200)).min(1),
});

const Verdict = marketingSection({
  result: z.enum(["pass", "fail"]),
  summary: marketingProse(800),
});

/** Who puts a fault right: the page's structure and links are the web
 * developer's, its words the copywriter's. */
export const MARKETING_CRO_OWNERS = ["web-developer", "copywriter"] as const;

const Finding = z.strictObject({
  id: boundedText(1, 20, "id"),
  page: text(1, 200),
  problem: text(1, 300),
  evidence: text(1, 300),
  recommendation: marketingProse(800),
  owner: z.enum(MARKETING_CRO_OWNERS),
});

/** The body of the audit, one key per template section. */
export const MarketingCroAuditBody = z.strictObject({
  scope: Scope,
  verdict: Verdict,
  findings: marketingTable(Finding),
}).superRefine((b, ctx) => {
  const faults = Array.isArray(b.findings) && b.findings.length > 0;
  if ((b.verdict.result === "fail") !== faults) {
    ctx.addIssue({
      code: "custom",
      path: ["verdict", "result"],
      message: "the verdict is fail exactly when there are findings",
    });
  }
});
export type MarketingCroAuditBody = z.infer<typeof MarketingCroAuditBody>;

/** The whole audit: frame and body. */
export const MarketingCroAudit =
  marketingArtifact("cro-audit", MarketingCroAuditBody);
export type MarketingCroAudit = z.infer<typeof MarketingCroAudit>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_CRO_AUDIT_SECTIONS = {
  "Scope": "scope",
  "Verdict": "verdict",
  "Findings": "findings",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CRO_AUDIT_HEADER = [] as const;
