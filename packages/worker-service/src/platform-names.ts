// Platform names in what a client reads. They stay in Latin letters in
// both languages (Facebook, Instagram, TikTok, Google, Snapchat,
// LinkedIn, X, Reddit): the way the owner's clients write them. The
// lines live in the gated store (group `platforms`); only the joining
// word between two names is Arabic.
import { marketingClientLine } from "@payroll/contract";
import type { AdsPlatform } from "./ads-ports";

export type Words = { en: string; ar: string };

/** The platforms an ads order can name. */
export const PLATFORM_KEYS = ["meta", "tiktok", "google", "youtube",
  "snapchat",
  "linkedin", "x", "reddit"] as const;

/** One platform's name, or undefined when it is not one of ours. */
export const platformName = (p: string): Words | undefined =>
  (PLATFORM_KEYS as readonly string[]).includes(p)
    ? marketingClientLine(`platforms.${p}`) : undefined;

/** Every platform's name, by platform. */
export const PLATFORM_NAMES = Object.fromEntries(PLATFORM_KEYS.map(
  (p) => [p, marketingClientLine(`platforms.${p}`)])) as
  Record<AdsPlatform, Words>;

/** "your Google ads" / its Arabic: the ads of one platform. */
export const platformAds = (p: string): Words => {
  const n = platformName(p);
  if (!n) return marketingClientLine("platforms.adsAll");
  return {
    en: marketingClientLine("platforms.ads", { name: n.en }).en,
    ar: marketingClientLine("platforms.ads", { name: n.ar }).ar };
};
