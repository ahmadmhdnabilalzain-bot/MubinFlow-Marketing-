// The few words the site frame itself shows (skip link, menu label, form
// fields, the other language). English and Arabic come from the client
// line store (LEDGER 4me), which shows Arabic only once its group passed
// the gate: the builder writes no Arabic of its own.
import path from 'node:path';
import { schemaTools } from '../web-mounts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..', '..');

const IDS = { skip: 'ui-words.skip', pages: 'ui-words.pages',
  menu: 'ui-words.menu',
  name: 'site-forms.name', email: 'site-forms.email',
  phone: 'site-forms.phone', message: 'site-forms.message',
  send: 'site-forms.send', trap: 'site-forms.trap',
  consent: 'site-forms.consent',
  required: 'ui-words.required', faq: 'site-frame.faq',
  recordClaim: 'site-story.claim', recordClient: 'site-story.client',
  recordCompany: 'site-story.company',
  stepAbout: 'site-story.about', stepPapers: 'site-story.papers',
  stepQuotes: 'site-story.quotes', stepPay: 'site-story.pay',
  stepPolicy: 'site-story.policy',
  notFoundTitle: 'site-frame.notFoundTitle',
  notFoundText: 'site-frame.notFoundText',
  wrongName: 'site-frame.wrongName', wrongEmail: 'site-frame.wrongEmail',
  wrongMessage: 'site-frame.wrongMessage',
  wrongConsent: 'site-forms.noConsent',
  card: 'site-forms.card' };

/** A line in a page's own language, or null while its Arabic is not
 * approved (4wa): the page then does without it, never invents one. */
export const said = (words, lang, key) => {
  const line = words?.[lang]?.[key];
  return line && (lang === 'en' || line !== words.en?.[key]) ? line : null;
};

/** { en: {...}, ar: {...} }; {business} is filled with `business`.
 * `ar.english`: the ids still shown in English because their group has
 * not passed the Arabic gate (4wa); the page marks them as English and
 * the build reports them. */
export async function uiWords(business) {
  await schemaTools();
  const { clientLine, shownLang } = await import(path.join(ROOT,
    'org/client-arabic/lines.ts'));
  const out = { en: { other: 'العربية' }, ar: { other: 'English',
    english: Object.values(IDS).filter((id) => shownLang('ar', id)
      === 'en') } };
  for (const [key, id] of Object.entries(IDS)) {
    const line = clientLine(id, { business });
    out.en[key] = line.en;
    out.ar[key] = line.ar;
  }
  return out;
}
