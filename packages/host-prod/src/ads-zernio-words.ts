// The words of a Zernio ad in the languages the client chose (5bf), and
// the room each platform gives them.
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsCreative } from "@payroll/marketing-worker-service";

export const CAP = { meta: 2000, tiktok: 100, x: 255, pinterest: 500 } as
  Record<string, number>;

/** The words sent: every language the client chose, never fewer (5bf);
 * words too long for the platform hold the order instead. */
export function bodyOf(c: AdsCreative, form: MarketingAdsForm): string {
  const en = form.languages.includes("english");
  const ar = form.languages.some((l) => l !== "english");
  const both = `${c.text.en}\n${c.text.ar}`;
  if (en && ar) return both;
  return en ? c.text.en : c.text.ar;
}

/** TikTok with both languages runs one ad for each (5bf): the English
 * first, then the Arabic in the same ad group. */
export const apart = (c: AdsCreative, form: MarketingAdsForm) =>
  c.platform === "tiktok" && form.languages.includes("english")
  && form.languages.some((l) => l !== "english");
