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
  consent: 'site-forms.consent' };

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
