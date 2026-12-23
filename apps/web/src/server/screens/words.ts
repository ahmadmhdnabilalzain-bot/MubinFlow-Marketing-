// Turns a screen's line table into the lines the view is given: the
// approved line in the reader's language, or a copywriter's new English
// held until it has approved Arabic.
import { marketingClientLine, type MarketingClientVars }
  from "@payroll/contract";
import { getTranslations } from "next-intl/server";
import en from "../../messages/en.json";
import type { Locale } from "../../i18n/config";
import type { Line } from "../../screens/parts";
import type { Source } from "../../screens/home/lines";

const englishOf = (key: string): string => String(key.split(".")
  .reduce<unknown>((v, k) => (v as Record<string, unknown>)?.[k], en) ?? key);

const fill = (s: string, v: MarketingClientVars) => s.replace(/\{(\w+)\}/g,
  (m, k: string) => String(v[k] ?? m));

export async function linesOf(table: Record<string, Source>,
  over: Record<string, string>, locale: Locale) {
  const t = await getTranslations();
  return (id: string, vars: MarketingClientVars = {}): Line => {
    const src = table[id];
    if (!src) throw new Error(`no line ${id}`);
    const approved = "msg" in src ? englishOf(src.msg)
      : marketingClientLine(src.client, vars).en;
    const fresh = over[id];
    if (fresh && fresh !== approved) {
      return { text: fill(fresh, vars), lang: "en" };
    }
    if ("client" in src) {
      const line = marketingClientLine(src.client, vars);
      return { text: line[locale], lang: locale === "ar"
        && line.ar !== line.en ? "ar" : "en" };
    }
    const text = t(src.msg as never, vars as never);
    return { text, lang: locale === "ar"
      && text !== fill(approved, vars) ? "ar" : "en" };
  };
}

export type Lines = Awaited<ReturnType<typeof linesOf>>;
