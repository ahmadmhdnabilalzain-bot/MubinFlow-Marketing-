// A page's words are held by language code (LEDGER 5bf). The writers
// answer in one flat shape; these two turn it into a row's `text` and back.
import { marketingCopyByLanguage }
  from '../../packages/contract/src/marketing-website-copy-languages.ts';

const FIELDS = { en: ['english', 'titleEn', 'descriptionEn'],
  ar: ['arabic', 'titleAr', 'descriptionAr'] };

/** `text` of the languages the fields hold. */
export const textOf = (a) => Object.fromEntries(Object.entries(FIELDS)
  .filter(([, [body]]) => a[body] !== undefined)
  .map(([code, [body, title, about]]) => [code,
    { body: a[body], seoTitle: a[title], seoDescription: a[about] }]));

/** The fields of a row, undefined for a language it does not hold. */
export const fieldsOf = (row) => Object.fromEntries(Object.entries(FIELDS)
  .flatMap(([code, [body, title, about]]) => {
    const t = row.text?.[code];
    return [[body, t?.body], [title, t?.seoTitle],
      [about, t?.seoDescription]];
  }));

/** A stored or filed document as readers take it: an old website copy is
 * read by language code, and nothing on file changes. */
export const byLanguage = (artifact, body) => (artifact === 'website-copy'
  && Array.isArray(body?.pages) ? marketingCopyByLanguage(body) : body);
