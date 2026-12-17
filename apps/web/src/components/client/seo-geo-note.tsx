// The search service is named with all five parts wherever a client
// reads it (LEDGER 4lg), each with a plain line, in the reader's language.
// The five lines sit behind "What this means", so a long explanation
// never crowds the price (the words are in the page, one touch away).
import { getTranslations } from "next-intl/server";
import { lineName } from "../../lib/line-name";

const PARTS = ["seo", "geo", "aeo", "aio", "sxo"] as const;
// A long line is stored in two keys (a JSON line stays under 80).

export async function SeoGeoNote({ description }: { description: string }) {
  if (lineName(description).kind !== "seo-geo") return null;
  const t = await getTranslations("me.money");
  return <details className="mt-1 text-xs text-ink-3">
    <summary className={"inline-flex min-h-11 cursor-pointer items-center "
      + "font-semibold text-accent"}>{t("means")}</summary>
    <p data-testid="seo-geo-note" className="mt-1 leading-relaxed">
      {PARTS.map((k) => `${t(`${k}Note`)} ${t(`${k}More`)}`).join(" ")}</p>
  </details>;
}
