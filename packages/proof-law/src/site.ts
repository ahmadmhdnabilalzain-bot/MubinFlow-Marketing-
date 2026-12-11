import { articlePage } from "./page-article";
import { expertisePage } from "./page-expertise";
import { homePage } from "./page-home";
import { LANGS, pathFor, type Lang, type PageId } from "./i18n";

const MAKE: Record<PageId, (l: Lang) => string> = {
  home: homePage, expertise: expertisePage, article: articlePage,
};
export const PAGE_IDS = Object.keys(MAKE) as PageId[];

/** Every page of the site in both languages: path -> html. */
export function buildPages(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of PAGE_IDS) {
    for (const lang of LANGS) out[pathFor(id, lang)] = MAKE[id](lang);
  }
  return out;
}
