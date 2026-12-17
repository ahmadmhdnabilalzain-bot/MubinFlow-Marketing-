// The words of a priced line, from the message files. Server side.
import { getTranslations } from "next-intl/server";
import { lineName } from "./line-name";

/** A function that words a line's stored description in the reader's
 * language. */
export async function lineNamer(): Promise<(d: string) => string> {
  const t = await getTranslations("me.money.line");
  const p = await getTranslations("me.figures.platform");
  return (d) => {
    const n = lineName(d);
    if (n.kind === "boosting") return t("boosting");
    if (n.kind === "study") return t("study");
    if (n.kind === "seo-geo") return t("seoGeo");
    if (n.kind === "plain") return d;
    const args = { present: t(`present.${n.present}` as never),
      platform: p(n.platform as never), n: n.seconds ?? 0 };
    return n.seconds === null ? t("piece", args) : t("pieceSeconds", args);
  };
}
