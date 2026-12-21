// LEDGER 4me: the ads order's client lines are read from the gated
// store (org/client-arabic/groups/ads-*.json), never written here. A
// group is shown in Arabic only once its gate record passes; until then
// the client reads the English in its place.
import {
  marketingClientArabicShown, marketingClientLine,
  type MarketingClientVars,
} from "@payroll/contract";
import type { Words } from "./platform-names";


/** The Arabic comma and semicolon, with the space after each: marks
 * between stored lines (no words), written as escapes so that no
 * Arabic stays in code. */
export const AR_COMMA = "\u060C ";
export const AR_SEMI = "\u061B ";

/** One stored line in both languages. `arVars` fills the Arabic when
 * its slots differ (a name, a list): the English then never carries
 * an Arabic slot value, gated or not. */
export function adsLine(id: string, vars: MarketingClientVars = {},
  arVars: MarketingClientVars = vars): Words {
  const e = marketingClientLine(id, vars);
  if (arVars === vars) return e;
  const group = id.slice(0, id.indexOf("."));
  return { en: e.en, ar: marketingClientArabicShown(group)
    ? marketingClientLine(id, arVars).ar : e.en };
}
