// LEDGER 4rh, 4um: all Arabic we write is formal Modern Standard Arabic
// unless the client asks for a dialect. This one list is every place a
// variety or register is stored: msa by default, any dialect the client
// asks for by name, never a "white dialect". Nothing infers a dialect.
import { z } from "zod";
import { text } from "./primitives";

export const MarketingArabicVariety = text(1, 40)
  .refine((v) => !/white|بيضاء/i.test(v),
    "a white dialect is not a register");
export type MarketingArabicVariety = z.infer<typeof MarketingArabicVariety>;

/** The variety when the client has not asked for another. */
export const MARKETING_ARABIC_VARIETY_DEFAULT: MarketingArabicVariety =
  "msa";

/** The register field of a document: formal Arabic when none is named. */
export const MarketingArabicRegister = MarketingArabicVariety
  .default(MARKETING_ARABIC_VARIETY_DEFAULT);

/** The variety a writer is to use for this client or chat. */
export const marketingArabicVariety = (
  x?: { arabicVariety?: MarketingArabicVariety | undefined } | null,
): MarketingArabicVariety => x?.arabicVariety
  ?? MARKETING_ARABIC_VARIETY_DEFAULT;
