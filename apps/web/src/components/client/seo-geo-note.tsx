// SEO and GEO are named in full where a client reads the service: the
// first mention spells both out, in the reader's language.
import { getTranslations } from "next-intl/server";
import { lineName } from "../../lib/line-name";

export async function SeoGeoNote({ description }: { description: string }) {
  if (lineName(description).kind !== "seo-geo") return null;
  const t = await getTranslations("me.money");
  return <p className="text-xs text-ink-3" data-testid="seo-geo-note">
    {t("seoNote")} {t("geoNote")}</p>;
}
