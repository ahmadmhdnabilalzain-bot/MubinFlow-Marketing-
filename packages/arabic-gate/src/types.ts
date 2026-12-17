// Shapes shared by the Arabic gate (LEDGER 4me). A text is a list of
// lines, each with a stable id, so every fault can name its line.
import { z } from "zod";

export const MarketingArabicLine = z.strictObject({
  id: z.string().min(1).max(80),
  ar: z.string().min(1).max(5000),
  /** The English source of this line, when there is one. */
  en: z.string().max(5000).optional(),
});
export type MarketingArabicLine = z.infer<typeof MarketingArabicLine>;

export const MARKETING_ARABIC_TOOLS =
  ["hunspell", "languagetool", "camel"] as const;
export type MarketingArabicTool = (typeof MARKETING_ARABIC_TOOLS)[number];

/** One thing a checker found, with the line it is in. */
export type MarketingArabicFinding = {
  source: MarketingArabicTool | "engine" | "bilingual" | "editor"
    | "second";
  line: string;
  excerpt: string;
  message: string;
  /** A replacement the checker offers, when it offers one. */
  fix?: string;
};

/** What a tool run gave: findings, or why it could not run. A tool
 * that could not run is never taken as clean. */
export type MarketingToolRun =
  | { tool: MarketingArabicTool; ran: true;
    findings: MarketingArabicFinding[] }
  | { tool: MarketingArabicTool; ran: false; why: string };
