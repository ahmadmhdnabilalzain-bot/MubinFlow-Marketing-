import type { MarketingCopy, MarketingLang } from "./types";
import { CLINIC_AR, CLINIC_EN } from "./copy-clinic";
import { TRADE_AR, TRADE_EN } from "./copy-trade";
import { SHOP_AR, SHOP_EN } from "./copy-shop";
import { AI_AR, AI_EN } from "./copy-ai";

/** Sample words by industry: UAE businesses, English and Arabic. */
export const MARKETING_SAMPLES: Record<string,
  Record<MarketingLang, MarketingCopy>> = {
  clinic: { en: CLINIC_EN, ar: CLINIC_AR },
  trade: { en: TRADE_EN, ar: TRADE_AR },
  shop: { en: SHOP_EN, ar: SHOP_AR },
  ai: { en: AI_EN, ar: AI_AR },
};
