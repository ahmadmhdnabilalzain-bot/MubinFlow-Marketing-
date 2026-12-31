// The search service is named with all five parts wherever a client
// reads it (LEDGER 4lg), each with a plain line, in the reader's language.
import { getTranslations } from "next-intl/server";

const PARTS = ["seo", "geo", "aeo", "aio", "sxo"] as const;
const SEARCH = ["SEO and GEO", "SEO, GEO, AEO, AIO and SXO",
  "SEO, GEO and related services"];
// A long line is stored in two keys (a JSON line stays under 80).

export async function SeoGeoNote({ description }: { description: string }) {
  if (!SEARCH.includes(description)) return null;
  const t = await getTranslations("me.money");
  return <p className="app-t-caption" data-testid="seo-geo-note">
    {PARTS.map((k) => `${t(`${k}Note`)} ${t(`${k}More`)}`).join(" ")}</p>;
}
