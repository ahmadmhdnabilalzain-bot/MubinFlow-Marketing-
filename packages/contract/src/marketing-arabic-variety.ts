// LEDGER 4rh: all Arabic we write is formal Modern Standard Arabic
// unless the client asks for a dialect. This is the client's answer:
// absent means "msa". Only an explicit ask by the client sets "gulf"
// (the UAE's own spoken Arabic); nothing infers it.
import { z } from "zod";

export const MarketingArabicVariety = z.enum(["msa", "gulf"]);
export type MarketingArabicVariety = z.infer<typeof MarketingArabicVariety>;

/** The variety when the client has not asked for another. */
export const MARKETING_ARABIC_VARIETY_DEFAULT: MarketingArabicVariety =
  "msa";

/** The variety a writer is to use for this client or chat. */
export const marketingArabicVariety = (
  x?: { arabicVariety?: MarketingArabicVariety | undefined } | null,
): MarketingArabicVariety => x?.arabicVariety
  ?? MARKETING_ARABIC_VARIETY_DEFAULT;
