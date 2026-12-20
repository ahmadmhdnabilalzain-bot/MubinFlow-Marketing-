// A live chat reply in Arabic (LEDGER 4me): the engine's checks only,
// before it is sent, with no review round (a reply cannot wait for
// the agents). A fault is a sentence the agent is given to try again.
// The digits of a reply are not a brand sheet's to judge, so a numeral
// fault counts only if it stands under both digit styles.
import { marketingCheckArabicText } from "@payroll/engine/marketing";
import { marketingArabicRules } from "./rules";

const faultsFor = (text: string, digits: "western" | "arabic-indic") => {
  const r = marketingCheckArabicText({ text, brand: { numerals:
    { default: digits }, terms: [], neverDiffer: [] } });
  return "result" in r ? r.result.faults.filter((f) => f.level === "fault")
    : [];
};

/** What is wrong with an Arabic reply, as sentences; [] when nothing. */
export function marketingArabicChatFaults(text: string,
  variety: "msa" | "gulf" = "msa"): string[] {
  const west = faultsFor(text, "western");
  const indic = new Set(faultsFor(text, "arabic-indic")
    .map((f) => `${f.rule}:${f.start}`));
  const out = west.filter((f) => indic.has(`${f.rule}:${f.start}`))
    .map((f) => `"${f.excerpt}": ${f.message}`);
  for (const r of marketingArabicRules([{ id: "reply", ar: text }],
    variety)) {
    out.push(`"${r.excerpt}": ${r.message}`);
  }
  return out;
}
