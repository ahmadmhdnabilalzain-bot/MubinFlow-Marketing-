// A page's title in the interface language (the layout's template adds
// the product name). A page exports `generateMetadata` made by this
// function with its key; the key is in `titles` in both files.
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export function pageTitle(key: string): () => Promise<Metadata> {
  return async () => {
    const t = await getTranslations("titles");
    return { title: t(key as never) };
  };
}
