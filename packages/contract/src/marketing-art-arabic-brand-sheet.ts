import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Channel = z.strictObject({
  channel: text(1, 120),
  // formal Arabic unless the client asked for a dialect (4rh), then any
  // one they asked for (4um); a "white dialect" is never one
  register: text(1, 40).refine((v) => !/white/i.test(v),
    "a white dialect is not a register").default("msa"),
  whereAndWhy: marketingProse(500),
  sampleLine: text(1, 300),
});

const Register = marketingSection({
  channels: marketingTable(Channel, { min: 1 }),
  address: z.enum(["masculine", "feminine", "plural", "impersonal"]),
  addressRule: marketingProse(600),
  greetingsAndOccasions: marketingProse(500),
});

const Confirmed = z.strictObject({ by: text(1, 120), date: IsoDate });

const Entry = z.strictObject({
  kind: z.enum(["brand", "product", "person", "place", "term"]),
  latinForm: text(1, 120),
  arabicForm: text(1, 160),
  saidAs: text(1, 200),
  inAnArabicLine: marketingProse(500),
  confirmation: marketingKnown(Confirmed),
});

const Names = marketingTable(Entry, { min: 1 }).superRefine((rows, ctx) => {
  if (rows[0] && rows[0].kind !== "brand") {
    ctx.addIssue({ code: "custom", path: [0, "kind"],
      message: "the first entry is the brand itself" });
  }
});

const FORMAT_KINDS =
  ["date", "time", "price", "phone", "percentage", "unit"] as const;

/** One format. `written` keeps one digit family; `machineForm` is the
 * tappable or machine-read form (a phone link, a price on a button, a
 * code), always in Western digits. */
const Format = z.strictObject({
  kind: z.enum(FORMAT_KINDS),
  written: text(1, 120),
  machineForm: text(1, 120).optional(),
  readAloud: text(1, 200),
});

const ARABIC_INDIC = /[٠-٩۰-۹]/;
const WESTERN = /[0-9]/;

const Numbers = marketingSection({
  digits: z.enum(["western", "arabic-indic"]),
  digitsRule: marketingProse(600),
  formats: marketingTable(Format, { min: 1 }),
  calendars: marketingProse(600),
}).superRefine((n, ctx) => {
  const seen = new Set<string>();
  n.formats.forEach((f, i) => {
    if (seen.has(f.kind)) {
      ctx.addIssue({ code: "custom", path: ["formats", i, "kind"],
        message: `${f.kind} is written once` });
    }
    seen.add(f.kind);
    if (f.machineForm !== undefined && ARABIC_INDIC.test(f.machineForm)) {
      ctx.addIssue({ code: "custom", path: ["formats", i, "machineForm"],
        message: `a ${f.kind} machine form uses Western digits only` });
    }
    const wrong = n.digits === "western" ? ARABIC_INDIC : WESTERN;
    if (wrong.test(f.written)) {
      ctx.addIssue({ code: "custom", path: ["formats", i, "written"],
        message: `a ${f.kind} must use ${n.digits} digits only` });
    }
  });
});

const Avoided = z.strictObject({
  word: text(1, 120),
  gloss: text(1, 160),
  reason: marketingProse(400),
  useInstead: text(1, 200),
});

const LatinNames = marketingSection({
  placement: marketingProse(500),
  punctuation: marketingProse(600),
  handlesHashtagsAndAddresses: marketingProse(600),
});

const Confirmation = marketingSection({
  reader: marketingKnown(text(1, 200)),
  method: marketingProse(400),
  onlyTheirReaderCanSettle: z.array(text(1, 300)).min(1),
});

/** The body of an Arabic brand sheet, one key per template section. */
export const MarketingArabicBrandSheetBody = z.strictObject({
  register: Register,
  namesAndTerms: Names,
  numbersAndFormats: Numbers,
  wordsNotUsed: marketingTable(Avoided),
  latinNamesInArabicLines: LatinNames,
  clientConfirmation: Confirmation,
});
export type MarketingArabicBrandSheetBody =
  z.infer<typeof MarketingArabicBrandSheetBody>;

/** The whole Arabic brand sheet: frame and body. */
export const MarketingArabicBrandSheet = marketingArtifact(
  "arabic-brand-sheet", MarketingArabicBrandSheetBody);
export type MarketingArabicBrandSheet =
  z.infer<typeof MarketingArabicBrandSheet>;

/** Template heading -> body key. */
export const MARKETING_ARABIC_BRAND_SHEET_SECTIONS = {
  "Register": "register",
  "Names and terms": "namesAndTerms",
  "Numbers and formats": "numbersAndFormats",
  "Words not used": "wordsNotUsed",
  "Latin names in Arabic lines": "latinNamesInArabicLines",
  "Client confirmation": "clientConfirmation",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ARABIC_BRAND_SHEET_HEADER = [] as const;
