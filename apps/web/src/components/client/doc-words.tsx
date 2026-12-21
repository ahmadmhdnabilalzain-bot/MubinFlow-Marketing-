// A held client line (`documents.<id>`), marked with its own language
// while its Arabic waits for the gate.
import { marketingClientLine, type MarketingClientVars }
  from "@payroll/contract";

export const docLine = (id: string, locale: "en" | "ar",
  vars?: MarketingClientVars) => {
  const line = marketingClientLine(`documents.${id}`, vars);
  return { text: line[locale],
    lang: locale === "en" || line.ar === line.en ? "en" : "ar" };
};

export function DocWords({ id, locale, vars }: { id: string;
  locale: "en" | "ar"; vars?: MarketingClientVars }) {
  const l = docLine(id, locale, vars);
  return <span lang={l.lang} dir={l.lang === "ar" ? "rtl" : "ltr"}
    className="inline-block">{l.text}</span>;
}
