// The one edge where an old website copy (english, arabic, seo.titleEn)
// is read into text held by language code (LEDGER 5bf). It returns a new
// value: the stored record, and so its approvals, never change.

export type MarketingPageText = {
  body: string; seoTitle: string; seoDescription: string };

type Record_ = Record<string, unknown>;

const CODE: Record<string, string> = { english: "en", arabic: "ar" };

function pageByLanguage(page: Record_) {
  // a page in neither shape is left for the schema to refuse
  if (page.text || !page.seo) {
    return page as Record_ & { text: Record<string, MarketingPageText> };
  }
  const { english, arabic, seo, ...rest } = page;
  const s = seo as Record<string, string>;
  return { ...rest, text: {
    en: { body: english as string, seoTitle: s.titleEn!,
      seoDescription: s.descriptionEn! },
    ar: { body: arabic as string, seoTitle: s.titleAr!,
      seoDescription: s.descriptionAr! } } };
}

export function marketingCopyByLanguage(body: Record_) {
  if (!Array.isArray(body.pages)) return body;
  const changes = body.legalChanges as Record_[] | undefined;
  return { ...body,
    pages: (body.pages as Record_[]).map(pageByLanguage),
    ...(changes ? { legalChanges: changes.map((c) => ({ ...c,
      language: CODE[c.language as string] ?? c.language as string })) }
      : {}) };
}
