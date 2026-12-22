import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

const ARABIC = /[؀-ۿ]/;

const Brief = marketingSection({
  concept: marketingProse(500),
  reader: marketingProse(500),
  singleAction: text(1, 200),
  arabic: marketingSection({
    register: z.literal("msa"),
    digits: z.enum(["western", "arabic-indic"]),
    address: marketingProse(600),
  }),
  /** Filled by code for the signer (4yj, 4yk; the Arabic gate, 4me). */
  outlook: marketingProse(800).optional(),
  attentionCase: marketingProse(1200).optional(),
  records: marketingProse(2000).optional(),
});

const Both = z.strictObject({ en: text(1, 160), ar: text(1, 160) });

const Line = z.strictObject({ en: text(1, 300), ar: text(1, 300) });
const Passage = z.strictObject({ en: text(1, 600), ar: text(1, 600) });

/** A length is the writer's aim, never a refusal (4za): the size here
 * only keeps a whole page out of the field. */
const Meta = marketingProse(2000);
const Seo = z.strictObject({
  titleEn: Meta,
  descriptionEn: Meta,
  titleAr: Meta,
  descriptionAr: Meta,
});

/** The client's own legal text is carried whole; a written page is
 * held to PAGE_MAX below. */
const LEGAL_MAX = 30000;
const PAGE_MAX = 2000;
const LEGAL_PATH = /^\/(privacy|terms)/i;

const Page = z.strictObject({
  heading: text(1, 120),
  path: boundedText(1, MARKETING_PATH_CHARS, "path"),
  purpose: marketingProse(300),
  english: marketingProse(LEGAL_MAX),
  arabic: marketingProse(LEGAL_MAX),
  gloss: marketingProse(LEGAL_MAX),
  callsToAction: marketingTable(z.strictObject({
    label: Both,
    destination: text(1, 300),
  }), { min: 1 }),
  seo: Seo,
  /** A product page's questions and answers, beside its text. */
  faq: z.array(z.strictObject({ question: Line, answer: Passage }))
    .min(3).max(4).optional(),
  /** A legal page with no Arabic original: linked, never translated. */
  englishOnly: z.literal(true).optional(),
  evidence: z.array(text(1, 40)),
});

/** The first screen's words: English word for word from the signed
 * concept, Arabic from the Arabic gate. `products` head each group and
 * its section, in Latin letters in both languages. */
const FirstScreen = z.strictObject({
  headline: Line,
  lead: Line,
  actions: z.array(z.strictObject({ product: text(1, 120), label: Both }))
    .min(1),
  products: z.array(text(1, 120)).min(1),
  liveMark: Both,
  demoLabel: Both,
  menu: z.array(Both).min(1),
});

/** Every word of the contact form, so none is written by the build. The
 * consent line says what the filed Privacy text says the tick agrees. */
const ContactForm = z.strictObject({
  name: Line, email: Line, subject: Line, question: Line, demo: Line,
  enquiry: Line,
  privacy: Line, message: Line, consent: Line, send: Line,
  success: Line, invalid: Line, failed: Line,
  /** The product choice's label; its options are the live products. */
  product: Line.optional(),
});

/** The picked concept's home sections: the company, one line for each
 * product, and the closing that carries both actions. */
const Home = z.strictObject({
  about: z.strictObject({ heading: Line, text: Passage }),
  products: z.array(z.strictObject({ product: text(1, 120), line: Line }))
    .min(1),
  closing: z.strictObject({ heading: Line }),
});

/** A filed legal sentence that names something not offered, with the
 * words the client is asked to take out. The page stays as filed. */
const LegalChange = z.strictObject({
  page: text(1, 40),
  language: z.enum(["english", "arabic"]),
  from: text(1, 2000),
  to: text(1, 2000),
  names: z.array(text(1, 60)).min(1),
  /** Why it is proposed; only code's own may add words. */
  why: z.enum(["not-live", "subject", "product", "language"])
    .optional(),
});

const Claim = z.strictObject({
  id: boundedText(1, 40, "id"),
  claim: text(1, 200),
  type: z.enum(["fact", "number", "comparison", "superlative", "offer",
    "outcome", "testimonial", "price", "health", "finance", "tax"]),
  evidence: marketingKnown(text(1, 300)),
  checked: IsoDate,
  confidence: z.enum(["confirmed", "qualified", "uncertain",
    "unsupported"]),
  status: z.enum(["supported", "needs-document", "softened", "removed"]),
  approver: text(1, 120),
});

type Body = {
  pages: z.infer<typeof Page>[];
  claimsList: z.infer<typeof Claim>[];
};

function checkPages(b: Body, ctx: z.RefinementCtx) {
  const ids = b.claimsList.map((c) => c.id);
  b.pages.forEach((p, i) => {
    if (!ARABIC.test(p.arabic)) {
      ctx.addIssue({ code: "custom", path: ["pages", i, "arabic"],
        message: "the Arabic text is written in Arabic script" });
    }
    if (!LEGAL_PATH.test(p.path) && ARABIC.test(p.english)) {
      ctx.addIssue({ code: "custom", path: ["pages", i, "english"],
        message: "the English text holds no Arabic script" });
    }
    if (p.englishOnly && !LEGAL_PATH.test(p.path)) {
      ctx.addIssue({ code: "custom", path: ["pages", i, "englishOnly"],
        message: "only a legal page is published in English alone" });
    }
    for (const k of ["english", "arabic", "gloss"] as const) {
      if (!LEGAL_PATH.test(p.path) && p[k].length > PAGE_MAX) {
        ctx.addIssue({ code: "custom", path: ["pages", i, k],
          message: `a written page is at most ${PAGE_MAX} characters` });
      }
    }
    p.evidence.forEach((x, j) => {
      if (!ids.includes(x)) {
        ctx.addIssue({ code: "custom", path: ["pages", i, "evidence", j],
          message: `${x} is not a row of the claims list` });
      }
    });
  });
}

function checkClaims(b: Body, ctx: z.RefinementCtx) {
  const cited = b.pages.flatMap((p) => p.evidence);
  b.claimsList.forEach((c, i) => {
    if (!cited.includes(c.id)) {
      ctx.addIssue({ code: "custom", path: ["claimsList", i, "id"],
        message: `no page cites claim ${c.id}` });
    }
    const weak = c.confidence === "uncertain"
      || c.confidence === "unsupported";
    if (weak && c.status === "supported") {
      ctx.addIssue({ code: "custom", path: ["claimsList", i, "status"],
        message: "a claim that is not confirmed is not supported" });
    }
  });
}

/** The body of the website copy, one key per template section. */
export const MarketingWebsiteCopyBody = z.strictObject({
  brief: Brief,
  pages: marketingTable(Page, { min: 1 }),
  claimsList: marketingTable(Claim),
  firstScreen: FirstScreen.optional(),
  contactForm: ContactForm.optional(),
  home: Home.optional(),
  /** Each language's name in its own script, for the switch. */
  languageSwitch: z.strictObject({ ar: text(1, 40), en: text(1, 40) })
    .optional(),
  legalChanges: z.array(LegalChange).optional(),
  /** One line under each screen of a product's scroll turn. */
  turns: z.array(z.strictObject({ product: text(1, 120),
    screen: text(1, 80), line: Line })).optional(),
  selfCheck: marketingSection({
    preHandoffChecklistResult: marketingProse(800),
  }),
}).superRefine((b, ctx) => {
  checkPages(b, ctx);
  checkClaims(b, ctx);
});
export type MarketingWebsiteCopyBody =
  z.infer<typeof MarketingWebsiteCopyBody>;

/** The whole website copy: frame and body. */
export const MarketingWebsiteCopy = marketingArtifact(
  "website-copy", MarketingWebsiteCopyBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["website-concept", "arabic-brand-sheet"],
    "website copy");
});
export type MarketingWebsiteCopy = z.infer<typeof MarketingWebsiteCopy>;

/** Template heading -> body key. */
export const MARKETING_WEBSITE_COPY_SECTIONS = {
  "Brief": "brief",
  "Pages": "pages",
  "Claims list": "claimsList",
  "Self-check": "selfCheck",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WEBSITE_COPY_HEADER = ["firstScreen", "turns",
  "contactForm", "legalChanges", "home", "languageSwitch"] as const;
