import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingOwner,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** A figure nobody gave is never filled in: the field stays and says
 * "not given" and why (W-SITE-DOCS). A real figure reads as before. */
const orNotGiven = <T extends z.ZodType>(schema: T) =>
  z.union([schema, z.strictObject({ notGiven: text(1, 300) })]);

const Goal = z.strictObject({
  goal: marketingProse(300),
  measure: text(1, 200),
  target: orNotGiven(MarketingQuantity),
  baseline: marketingKnown(MarketingQuantity),
  primary: z.boolean(),
});

const Page = z.strictObject({
  name: text(1, 80),
  purpose: marketingProse(300),
  action: text(1, 200),
  priority: z.enum(["must", "should", "later"]),
  sections: z.array(text(1, 300)).optional(),
  screens: z.array(text(1, 300)).optional(),
});

const Audience = z.strictObject({
  who: text(1, 200),
  need: text(1, 300),
  device: text(1, 80),
});

const Proof = z.strictObject({
  item: text(1, 200),
  bringer: MarketingOwner,
  arrives: IsoDate,
});

const SiteLanguage = z.enum(["English", "Modern Standard Arabic"]);

/** The languages the client chose, one or both (LEDGER 5bf). */
const Language = marketingSection({
  languages: z.array(SiteLanguage).min(1),
  /** Which pages carry each language; only where there are two. */
  bothOn: marketingProse(400).optional(),
  defaultLanguage: SiteLanguage,
}).superRefine((l, ctx) => {
  const no = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (new Set(l.languages).size !== l.languages.length) {
    no("languages", "each language is named once");
  }
  if (!l.languages.includes(l.defaultLanguage)) {
    no("defaultLanguage", "the default is one the client chose");
  }
  if (l.languages.length > 1 && !l.bothOn) {
    no("bothOn", "say which pages carry each language");
  }
});

const Limits = marketingSection({
  budget: orNotGiven(Money),
  deliveryWeeks: orNotGiven(z.number().int().min(1)),
  tech: marketingProse(600),
  outOfScope: z.array(text(1, 200)),
});

/** The body of a website brief, one key per template section. */
export const MarketingWebsiteBriefBody = z.strictObject({
  goals: marketingTable(Goal, { min: 1 }),
  pages: marketingTable(Page, { min: 1 }),
  audienceAndProof: marketingSection({
    audiences: marketingTable(Audience, { min: 1 }),
    proof: marketingTable(Proof),
  }),
  languages: Language,
  limits: Limits,
  launchAndApproval: marketingSection({
    launchDate: orNotGiven(IsoDate),
    approver: MarketingPerson,
    delegate: MarketingPerson,
  }),
});
export type MarketingWebsiteBriefBody =
  z.infer<typeof MarketingWebsiteBriefBody>;

/** The whole website brief: frame and body. */
export const MarketingWebsiteBrief =
  marketingArtifact("website-brief", MarketingWebsiteBriefBody)
    .superRefine((doc, ctx) => {
      doc.body.limits.outOfScope.forEach((row, i) => {
        if (/\b(headline|verbatim|as written|unaltered)\b/i.test(row)) {
          ctx.addIssue({ code: "custom",
            path: ["body", "limits", "outOfScope", i],
            message: "the brief fixes no headline or wording for the "
              + "concepts; they write their own (LEDGER 4ll)" });
        }
      });
    });
export type MarketingWebsiteBrief = z.infer<typeof MarketingWebsiteBrief>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_WEBSITE_BRIEF_SECTIONS = {
  "Goals": "goals",
  "Pages": "pages",
  "Audience and proof": "audienceAndProof",
  "Languages": "languages",
  "Limits": "limits",
  "Launch and approval": "launchAndApproval",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_BRIEF_HEADER = [] as const;
