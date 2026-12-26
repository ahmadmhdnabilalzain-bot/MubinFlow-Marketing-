export { marketingArabicApproved, MARKETING_ARABIC_MAX_REWRITES }
  from "./approve";
export type { MarketingApprovalDeps, MarketingApprovalResult,
  MarketingSeat } from "./approve";
export { marketingBilingualFaults, marketingEngineFaults,
  marketingProtectedTerms, marketingRewriteDrift } from "./engine-checks";
export { marketingBrandTransliteration, marketingKeptBrandFaults }
  from "./brand-kept";
export type { MarketingKeptBrand } from "./brand-kept";
export { marketingArabicRules, MARKETING_ARABIC_SPOKEN } from "./rules";
export { marketingRunDefaultTools, MARKETING_ARABIC_TOOLS_ON }
  from "./tools";
export { marketingRunHunspell } from "./tool-hunspell";
export { marketingRunLanguageTool, LANGUAGETOOL_OFF }
  from "./tool-languagetool";
export { marketingRunCamel } from "./tool-camel";
export { marketingClaudeSeat, marketingRuntimeSeats, marketingRulerModel }
  from "./seats-live";
export type { SeatCall, SeatOptions } from "./seats-live";
export { marketingArabicRecordJson, marketingArabicRecordPasses,
  marketingArabicRecordProblems, marketingArabicTextHash,
  marketingArabicRecordCovers,
  MarketingArabicRecord, MARKETING_ARABIC_REQUIRED_TOOLS }
  from "./record";
export { marketingArabicRecordRetire } from "./retired";
export type { MarketingArabicLine, MarketingArabicFinding,
  MarketingToolRun, MarketingArabicTool } from "./types";
export { marketingToolsRecordProblems, MarketingToolsRecord,
  MARKETING_TOOLS_TIER } from "./tools-record";
