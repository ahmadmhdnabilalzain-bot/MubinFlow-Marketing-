// LEDGER 4me: the ads order's client lines are read from the gated
// store (org/client-arabic/groups/ads-*.json), never written here. A
// group is shown in Arabic only once its gate record passes; until then
// the client reads the English in its place.
import {
  marketingAdEditLine, marketingAdEditReason,
  marketingClientArabicShown, marketingClientLine,
  type MarketingClientVars,
} from "@payroll/contract";
import type { Words } from "./platform-names";


/** The Arabic comma and semicolon, with the space after each: marks
 * between stored lines (no words), written as escapes so that no
 * Arabic stays in code. */
export const AR_COMMA = "\u060C ";
export const AR_SEMI = "\u061B ";

/** An offer of a call or a meeting: the ads package has none (4wz). */
const OFFER = new RegExp([
  "(review|monthly|weekly|strategy|account|kick-?off) (call|meeting)",
  "(book|schedule|join|arrange) (a|your) (call|meeting)",
  "we(?: will|'ll) (call|phone) you",
  // "meeting", not the word for "social" that begins the same way
  "\u0627\u062C\u062A\u0645\u0627\u0639(?!\u064A)",
  "\u0645\u0643\u0627\u0644\u0645\u0629 (\u0645\u0631\u0627\u062C"
  + "\u0639\u0629|\u0634\u0647\u0631\u064A\u0629|\u0623\u0633"
  + "\u0628\u0648\u0639\u064A\u0629)",
].join("|"), "i");

/** Refuses an ads line of ours that offers a call or a meeting. */
export function refuseCallOffer(line: Words): Words {
  if ([line.en, line.ar].some((x) => OFFER.test(x))) throw new Error(
    "an ads line may not offer a call or a meeting (4wz)");
  return line;
}

/** One stored line in both languages. `arVars` fills the Arabic when
 * its slots differ (a name, a list): the English then never carries
 * an Arabic slot value, gated or not. */
export function adsLine(id: string, vars: MarketingClientVars = {},
  arVars: MarketingClientVars = vars): Words {
  const e = marketingClientLine(id, vars);
  if (arVars === vars) return refuseCallOffer(e);
  const group = id.slice(0, id.indexOf("."));
  return refuseCallOffer({ en: e.en, ar: marketingClientArabicShown(group)
    ? marketingClientLine(id, arVars).ar : e.en });
}

/** The client's own words for an ad were not taken, and why. */
export const editNotUsed = (why: string) => {
  const line = `ads-app.${marketingAdEditLine(marketingAdEditReason(why))}`;
  return adsLine("ads-app.editNotUsed", { why: adsLine(line, {}).en });
};
