// Each page of the copy against the signed page row (W-SITE-DOCS): the
// named sections, the actions, the products and the footer, in both
// languages. The writer meets the same checks the guard runs. Pure.
import { actionsOn, destinationOf, plainAt } from './site-cta.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import { copyFaults } from './site-copy-gates.mjs';
import { sectionsOf, shapeFaults } from './site-copy-shape.mjs';
import { headlineFaults } from './site-headline.mjs';
import { missingLegal } from './site-legal.mjs';
import { productFaults, productOf } from './site-product-page.mjs';
import { fieldsOf } from './site-page-text.mjs';
import { wants } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const AR_HEAD = { Vision: /^## .*رؤي/m };
const block = (text, head) => String(text).split(/^(?=## )/m)
  .find((b) => b.startsWith(`## ${head}\n`)) ?? '';

/** A section the signed brief names, as an aim, in each language. */
export function namedFaults(f, name, { english, arabic }) {
  return list(f.sections?.[name]).flatMap((s) => [
    ...(english !== undefined && !/\baim/i.test(block(english, s.name))
      ? [{ field: 'english', fault: `needs a "## ${s.name}" section stating `
        + 'an aim' }] : []),
    ...(arabic !== undefined && AR_HEAD[s.name]
      && !AR_HEAD[s.name].test(arabic)
      ? [{ field: 'arabic', fault: `needs the ${s.name} section` }] : [])]);
}

/** The writer is told 2 or 3 sections: a page cut below is not whole. */
export const countFaults = (english) => (sectionsOf(english) >= 2 ? []
  : [{ field: 'english', fault: 'has fewer than 2 "## " sections' }]);

/** The home page ends with "---" and the signed footer, both ways. */
export function footerFaultsOf(f, name, { english, arabic }) {
  const lines = list(f.footer?.lines);
  if (name.toLowerCase() !== 'home' || !lines.length) return [];
  const after = (t) => String(t).split(/^-{3,}$/m)[1] ?? '';
  const en = english === undefined ? [] : lines.filter((l) =>
    !after(english).split('\n').includes(l)).map((l) => ({ field: 'english',
    fault: `footer: omits "${l}" after "---"` }));
  const marks = lines.join(' ').match(/\d{4,}|©/g) ?? [];
  const ar = arabic === undefined || (after(arabic).trim()
    && marks.every((m) => after(arabic).includes(m))) ? []
    : [{ field: 'arabic', fault: 'footer: after "---", the maker, licence '
      + 'and copyright lines with their number and ©' }];
  return [...en, ...ar];
}

const actionFaults = (f, name, row) => actionsOn(name, f).flatMap((p) => {
  const call = list(row.callsToAction)
    .find((c) => c.destination === destinationOf(p, f.host));
  return call && call.label?.en?.trim() && call.label?.ar?.trim() ? []
    : [{ field: 'action', fault: `the action of ${p.name} is missing` }];
});

/** The contact request is the lead goal: its page carries the form.
 * A page with no product's action leads where the client's action goes. */
function goalFaults(f, name, row) {
  const contact = /^contact/i.test(name);
  if (!contact && actionsOn(name, f).length) return [];
  const to = contact ? '/contact#form' : plainAt(f);
  return list(row.callsToAction).some((c) => c.destination === to) ? []
    : [{ field: 'action', fault: contact ? 'the contact form action is '
      + 'missing' : `the button does not lead to ${to}, the client's action` }];
}

const parity = (name, row) => (row.arabic === undefined ? []
  : shapeFaults(row.arabic, { count: row.english === undefined ? undefined
    : sectionsOf(row.english),
    home: name.toLowerCase() === 'home' }))
  .filter((x) => /sections|heading/.test(x))
  .map((fault) => ({ field: 'arabic', fault }));

/** The finished text meets the writer's bans again. */
const banFaults = (f, row) => copyFaults({ heading: row.heading,
  english: row.english, arabic: row.arabic,
  ctaLabel: list(row.callsToAction).map((c) =>
    Object.values(c.label ?? {}).join(' ')).join('\n'),
  titleEn: row.titleEn, titleAr: row.titleAr,
  descriptionEn: row.descriptionEn, descriptionAr: row.descriptionAr }, f);

/** The sections the page must hold beside its text. */
function partFaults(f, name, row, body) {
  const home = name.toLowerCase() === 'home';
  return [...(productOf(f, name) && !row.faq ? [{ field: 'faq',
    fault: 'the product page has no questions and answers' }] : []),
  ...(home && list(f.products).length && !body.home ? [{ field: 'home',
    fault: 'the home sections are missing' }] : [])];
}

/** Every fault of the finished copy; a legal text is the client's own. */
export function copyDocFaults(f, body) {
  return list(f.pages).filter((p) => !LEGAL.test(p) && !missingLegal(f, p))
    .flatMap((name) => {
      const found = list(body.pages).find((p) => p.path === slugOf(name));
      if (!found) return [];
      const row = { ...found, ...fieldsOf(found) };
      return [...namedFaults(f, name, row), ...footerFaultsOf(f, name, row),
        ...actionFaults(f, name, row), ...goalFaults(f, name, row),
        ...countFaults(row.english ?? row.arabic), ...parity(name, row),
        ...(row.english === undefined ? []
          : productFaults(f, name, row.english)), ...partFaults(f, name, row,
          body),
        ...(name.toLowerCase() === 'home' && wants(f, 'ar')
          ? headlineFaults(f.concept?.headline?.ar, row.arabic) : []),
        ...banFaults(f, row)].map((x) =>
        `site-guard: ${name}: ${x.field}: ${x.fault}`);
    });
}
