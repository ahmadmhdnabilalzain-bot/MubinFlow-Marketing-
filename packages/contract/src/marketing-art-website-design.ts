import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId } from "./marketing-product-ids";
import { MarketingBrandKept, marketingDesignBrandProblems }
  from "./marketing-brand-source";

/** Who checks a page design before the creative director approves. */
export const MARKETING_DESIGN_REVIEWERS = ["quality-reviewer",
  "cro-specialist"] as const;

/** One page, designed around the approved pictures (LEDGER 4kp). */
const Page = z.strictObject({
  page: MarketingStepId,
  pictures: z.array(MarketingStepId).min(1),
  /** Words a visitor reads or clicks are live text, never pixels. */
  words: z.literal("live-text"),
  layout: text(1, 300),
  layers: text(1, 300),
});

const Check = z.strictObject({
  page: MarketingStepId,
  by: z.enum(MARKETING_DESIGN_REVIEWERS),
  verdict: z.enum(["agree", "change", "object"]),
  note: marketingProse(300),
  date: IsoDate,
});

const Approval = marketingSection({
  why: marketingProse(600),
  approvedBy: z.literal("creative-director"),
  date: IsoDate,
});

/** The body of the website design, one key per template section. */
export const MarketingWebsiteDesignBody = z.strictObject({
  /** The recorded logo and the brand colours the design carries, with
   * the brand it must keep from the signed intake (LEDGER 4lu). */
  brand: z.strictObject({ logo: text(1, 200),
    colours: z.array(z.string().regex(/^[0-9A-F]{6}$/)).min(1).max(12),
    kept: MarketingBrandKept.optional() }).optional(),
  pages: marketingTable(Page, { min: 1 }),
  checks: marketingTable(Check, { min: 2 }),
  approval: Approval,
});
export type MarketingWebsiteDesignBody =
  z.infer<typeof MarketingWebsiteDesignBody>;

type Body = MarketingWebsiteDesignBody;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path: ["body", ...path], message });

function checkPages(b: Body, ctx: Ctx) {
  const ids = b.pages.map((p) => p.page);
  b.pages.forEach((p, i) => {
    if (ids.indexOf(p.page) !== i) {
      fail(ctx, ["pages", i, "page"], `page ${p.page} is declared once`);
    }
    for (const by of MARKETING_DESIGN_REVIEWERS) {
      const rows = b.checks.filter((c) => c.page === p.page && c.by === by);
      if (rows.length === 0 || rows[rows.length - 1]!.verdict !== "agree") {
        fail(ctx, ["checks"],
          `${by} checks page ${p.page}, and the last is agree`);
      }
    }
  });
  b.checks.forEach((c, i) => {
    if (!ids.includes(c.page)) {
      fail(ctx, ["checks", i, "page"], `${c.page} is not a page`);
    }
  });
}

/** The whole website design: frame and body. */
export const MarketingWebsiteDesign = marketingArtifact(
  "website-design", MarketingWebsiteDesignBody,
).superRefine((doc, ctx) => {
  checkPages(doc.body, ctx);
  const b = doc.body.brand;
  if (b?.kept !== undefined) {
    for (const m of marketingDesignBrandProblems(b, b.kept)) {
      ctx.addIssue({ code: "custom", path: ["body", "brand"], message: m });
    }
  }
  requireBuiltFrom(doc, ctx, ["website-visuals", "website-copy"],
    "the website design");
  for (const k of ["clientApproval", "release"] as const) {
    if (doc.envelope[k] !== undefined) {
      ctx.addIssue({ code: "custom", path: ["envelope", k],
        message: "the creative director approves the design; the owner "
          + "or the client is not an approver here" });
    }
  }
});
export type MarketingWebsiteDesign = z.infer<typeof MarketingWebsiteDesign>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_DESIGN_SECTIONS = {
  "Pages": "pages",
  "Checks": "checks",
  "Approval": "approval",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_DESIGN_HEADER = ["brand"] as const;
