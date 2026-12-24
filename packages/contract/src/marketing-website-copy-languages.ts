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

type ByLanguage = Record_ & {
  pages?: ReturnType<typeof pageByLanguage>[];
  legalChanges?: (Record_ & { language: string })[] };

export function marketingCopyByLanguage(body: Record_): ByLanguage {
  // a body with no page list is left as it is, for the schema to refuse
  if (!Array.isArray(body.pages)) return body as ByLanguage;
  const changes = body.legalChanges as Record_[] | undefined;
  return { ...body,
    pages: (body.pages as Record_[]).map(pageByLanguage),
    ...(changes ? { legalChanges: changes.map((c) => ({ ...c,
      language: CODE[c.language as string] ?? c.language as string })) }
      : {}) };
}

export const MARKETING_OLD_COPY = "website copy text is held by language "
  + "code: the old english and arabic fields are read, never written";

/** Whether a document about to be written is a copy in the old shape. */
export function marketingIsOldCopy(doc: unknown): boolean {
  const d = doc as { envelope?: { artifact?: string };
    body?: { pages?: unknown; legalChanges?: unknown } } | null | undefined;
  if (d?.envelope?.artifact !== "website-copy") return false;
  const list = (v: unknown) => (Array.isArray(v) ? v as Record_[] : []);
  return list(d.body?.pages).some((p) => p?.seo !== undefined
      || p?.english !== undefined || p?.arabic !== undefined)
    || list(d.body?.legalChanges)
      .some((c) => String(c?.language) in CODE);
}
