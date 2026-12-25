// The words of a Zernio ad in the languages the client chose (5bf), and
// the room each platform gives them.
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsCreative } from "@payroll/marketing-worker-service";

/** Snapchat's (its headline) and Reddit's (its title) are on their own
 * pages (read 2026-12-25); LinkedIn's page names none. */
export const CAP = { meta: 2000, tiktok: 100, x: 255, snapchat: 34,
  reddit: 300, youtube: 90 } as Record<string, number>;

/** The words sent: every language the client chose, never fewer (5bf);
 * words too long for the platform hold the order instead. */
export function bodyOf(c: AdsCreative, form: MarketingAdsForm): string {
  const en = form.languages.includes("english");
  const ar = form.languages.some((l) => l !== "english");
  const both = `${c.text.en}\n${c.text.ar}`;
  if (en && ar) return both;
  return en ? c.text.en : c.text.ar;
}

/** Platforms whose line is too short for two languages: with both,
 * each has its own ad (5bf); YouTube's one ad holds a line of each. */
export const ONE_EACH: readonly string[] = ["tiktok", "snapchat",
  "youtube"];

/** The English first, then the Arabic in the same ad group. */
export const apart = (c: AdsCreative, form: MarketingAdsForm) =>
  ONE_EACH.includes(c.platform) && form.languages.includes("english")
  && form.languages.some((l) => l !== "english");

/** A platform whose own line is this short: its length is checked even
 * when one language is sent. */
export const ALWAYS_CAPPED: readonly string[] = ["x", "tiktok",
  "snapchat", "reddit", "youtube"];
