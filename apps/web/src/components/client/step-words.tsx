// A step's words, marked with the language they are really in: a line
// held for its Arabic reads English on the Arabic page (LEDGER 4wa).
import { marketingClientLine } from "@payroll/contract";

export function StepWords({ id, line, lang }: { id: string;
  line: "step" | "auto" | "flow"; lang: "en" | "ar" }) {
  const l = marketingClientLine(line === "flow" ? `timeline.flow-${id}`
    : `order.${line}.${id}`);
  const english = lang === "en" || l.ar === l.en;
  return <span lang={english ? "en" : "ar"} dir={english ? "ltr" : "rtl"}
    className="inline-block first-letter:uppercase">
    {english ? l.en : l.ar}</span>;
}
