// The checkers run before any agent reads the text (LEDGER 4me). The
// set kept is the one the vetting earned (lab/w-arabic/vet/RESULTS.md):
// LanguageTool and CAMeL Tools. Hunspell stays in the code, off by
// default: it caught nothing the others did not. The house rules
// (rules.ts) run with the engine's checks.
import { marketingRunCamel } from "./tool-camel";
import { marketingRunHunspell } from "./tool-hunspell";
import { marketingRunLanguageTool } from "./tool-languagetool";
import type {
  MarketingArabicLine, MarketingArabicTool, MarketingToolRun,
} from "./types";

export const MARKETING_ARABIC_TOOLS_ON: readonly MarketingArabicTool[] =
  ["languagetool", "camel"];

export async function marketingRunDefaultTools(
  lines: readonly MarketingArabicLine[],
  on: readonly MarketingArabicTool[] = MARKETING_ARABIC_TOOLS_ON,
): Promise<MarketingToolRun[]> {
  const out: MarketingToolRun[] = [];
  if (on.includes("hunspell")) out.push(marketingRunHunspell(lines));
  if (on.includes("languagetool")) {
    out.push(await marketingRunLanguageTool(lines));
  }
  if (on.includes("camel")) out.push(await marketingRunCamel(lines));
  return out;
}
