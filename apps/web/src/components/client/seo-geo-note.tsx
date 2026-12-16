// The search service is named with all five parts wherever a client
// reads it (LEDGER 4lg), each with a plain line, in the reader's language.
import { getTranslations } from "next-intl/server";
import { lineName } from "../../lib/line-name";

const PARTS = ["seoNote", "geoNote", "aeoNote", "aioNote", "sxoNote"] as const;

export async function SeoGeoNote({ description }: { description: string }) {
  if (lineName(description).kind !== "seo-geo") return null;
  const t = await getTranslations("me.money");
  return <p className="text-xs text-ink-3" data-testid="seo-geo-note">
    {PARTS.map((k) => t(k)).join(" ")}</p>;
}
