// The set-up guide that every website zip carries (LEDGER 4rx, 5ei):
// one PDF per language of the client under guide/, covering every host
// the guide knows and any other one. It is made from the same words in
// both, with the client's own host first when they named one.
import {
  marketingGuideHtml, marketingGuideTitle, type GuideOptions, type Lang,
} from "./zip-guide-doc";
import { marketingHtmlPdf } from "./zip-guide-pdf";
import type { ZipEntry } from "./zip-write";

export type { GuideOptions, Lang } from "./zip-guide-doc";
export {
  marketingGuideHtml, marketingGuideOrder,
} from "./zip-guide-doc";
export type { GuideAnswer } from "./zip-guide-client";
export { marketingGuideHost } from "./zip-guide-client";

const LANGS: readonly Lang[] = ["en", "ar"];

/** Where the guide of one language sits in the zip. */
export const marketingGuidePath = (lang: Lang) =>
  `guide/website-guide-${lang}.pdf`;

/** The guides a zip holds for a client of both languages. */
export const MARKETING_GUIDE_PATHS: readonly string[] =
  LANGS.map(marketingGuidePath);

/** The guide files of a zip, in the client's languages (both when none
 * is said). */
export async function marketingGuideFiles(o: GuideOptions = {}):
  Promise<ZipEntry[]> {
  return Promise.all((o.languages ?? LANGS).map(async (lang) => ({
    path: marketingGuidePath(lang), bytes: await marketingHtmlPdf(
      marketingGuideHtml(lang, o), marketingGuideTitle(lang, o)) })));
}

/** The guides a zip lacks, from the paths it holds. A website zip with
 * one missing is not delivered (4rx). */
export function marketingGuideMissing(paths: readonly string[]):
  string[] {
  const has = new Set(paths);
  return MARKETING_GUIDE_PATHS.filter((p) => !has.has(p));
}
