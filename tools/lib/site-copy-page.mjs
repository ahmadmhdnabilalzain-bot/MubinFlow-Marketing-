// One website page's copy (W-SITE-DOCS): what the writer is told, the
// checks both languages meet, the page's Arabic as a gate group and its
// row in the document. Used by the first version and by a returned one.
import { DESC_AIM, TITLE_AIM } from './seo-geo-g-links.mjs';
import { engineFaults } from './site-engine-check.mjs';
import { LINES, engineFieldOf } from './site-arabic-fields.mjs';
import { slugOf } from './site-facts.mjs';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { pageLines } from './site-gate-lines.mjs';
import { SHAPE, sectionsOf, shapeFaults } from './site-copy-shape.mjs';
import {
  countFaults, footerFaultsOf, namedFaults,
} from './site-page-checks.mjs';
import {
  actionsOn, callsOf, ctaFaults, ctaKey, ctaRule, secondAr,
} from './site-cta.mjs';
import { productOf } from './site-rows.mjs';
import { headlineFaults } from './site-headline.mjs';
import { productFaults, productTask } from './site-product-page.mjs';
import { resultFaults } from './site-claims.mjs';
import { BLOCK, H1_WORDS } from './aims.mjs';
import { BLOCK_SHAPES } from './site-build/blocks/index.mjs';
import { textOf } from './site-page-text.mjs';
import { PUBLIC_RULE, publicFaults } from './public-details.mjs';

export const ROLE = 'copywriter';
export const RULES = 'Write website copy for a UAE business. Use only '
  + 'the facts given: invent no figure, client or quote. Name only live '
  + 'products, never "coming soon". No price. Never write CRM or ERP. '
  + '"smart" may lead; AI never in a heading. '
  + 'No compliance or certification claim. UAE only. Write a product name '
  + 'exactly as listed under `live`, never a shorter form of it. '
  + 'When the facts hold `positioning`, write for its buyer: show what '
  + 'they use today against what changes here. A page that only lists '
  + 'features is weak. Claim nothing its `notYet` lists. '
  + 'Answer one JSON object, nothing else.' + PUBLIC_RULE;

export const isHome = (page) => page.toLowerCase() === 'home';

const homeRule = (page, f) => (isHome(page)
  ? `\nKeep the picked headline "${f.concept.headline.en}" as \`heading\` `
    + `and the picked message "${f.concept.message}" in \`english\`. `
    + (f.footer?.lines?.length ? 'End with a line "---" and exactly these '
      + `footer lines: ${f.footer.lines.join(' | ')}`
      : 'This page may end with a line "---" and short footer lines.')
  : '');

const aboutRule = (page, f) => {
  const own = productOf(page, f);
  if (own) return `\nThis page is about ${own.name}, which ${
    own.about || 'is live'}.${own.kind === 'app' && f.approvalPromise
      ? ` Only here: ${f.approvalPromise}` : ''}`;
  return (f.sections?.[page] ?? []).map((s) => `\nHold a "## ${s.name}" `
    + `section stating an aim only, never a fact: ${s.text}`).join('');
};

const footerFaults = (page, f, text) => (isHome(page)
  ? (f.footer?.lines ?? []).filter((l) => !String(text).includes(l))
    .map((l) => ({ field: 'english', fault: `omits "${l}"` })) : []);

const headingRule = (page) => (isHome(page) ? ''
  : `\nAim for a heading of at most ${H1_WORDS} words.`);

export const englishTask = (page, f) => `Page "${page}".${homeRule(page, f)}${
  headingRule(page)}${aboutRule(page, f)}${productTask(f, page)}${
  ctaRule(page, f)}\n${SHAPE}\n${BLOCK_SHAPES}\n\`english\` holds that whole `
  + 'text.'
  + `\nAnswer {"heading","english","ctaLabel",`
  + `"titleEn" (aim ${TITLE_AIM}),"descriptionEn" (aim ${DESC_AIM})}.`;

export const arabicTask = (page, en, f) => `Page "${page}". Write it in Modern `
  + 'Standard Arabic, meaning for meaning, names kept in Latin letters.'
  + '\n`arabic` keeps the English shape: the same "# " line, the same '
  + '"## " sections in the same order, each with its paragraph (aim '
  + `${BLOCK[0]} to ${BLOCK[1]} words). Keep every "### " heading and `
  + '"- " item, one for one, with the same ":" and "|" marks.'
  + secondAr(page, f)
  + (isHome(page) && f.concept.headline.ar
    ? ` The "# " line is the picked Arabic headline "${
      f.concept.headline.ar}" addressed to the plural: change only the `
      + 'address, never another word.' : '')
  + (isHome(page) && f.footer?.lines?.length ? ' End with "---" and the '
    + 'footer lines, keeping every number and ©.' : '')
  + ' Address the reader in the plural. Promise no reply time.'
  + (f.sections?.[page] ?? []).map((s) => s.name === 'Vision'
    ? ' Head the Vision section "## الرؤية".' : '').join('')
  + '\nAnswer {"arabic","gloss" (literal English of the Arabic),'
  + `"ctaLabelAr","titleAr" (aim ${TITLE_AIM}),"descriptionAr" (aim ${
    DESC_AIM})}.\n`
  + `[ENGLISH]\n${JSON.stringify(en)}\n[END ENGLISH]`;

/** Arabic as the only language: written from the brief, not translated. */
export const arabicFirstTask = (page, f) => `Page "${page}". Write it in `
  + 'Modern Standard Arabic from the facts, not as a translation; names '
  + 'kept in Latin letters.\n`arabic` holds the whole page: a "# " line, '
  + '2 or 3 "## " sections, each heading with its paragraph (aim '
  + `${BLOCK[0]} to ${BLOCK[1]} words).`
  + secondAr(page, f)
  + (isHome(page) ? ` The "# " line is the picked Arabic headline "${
    f.concept.headline.ar}" addressed to the plural: change only the `
    + 'address.' : '')
  + (isHome(page) && f.footer?.lines?.length ? ' End with "---" and the '
    + 'footer lines, keeping every number and ©.' : '')
  + ' Address the reader in the plural. Promise no reply time.'
  + (f.sections?.[page] ?? []).map((s) => s.name === 'Vision'
    ? ' Hold a "## الرؤية" section stating an aim only.' : '').join('')
  + '\nAnswer {"arabic","gloss" (literal English of the Arabic),'
  + `"ctaLabelAr","titleAr" (aim ${TITLE_AIM}),"descriptionAr" (aim ${
    DESC_AIM})}.`;

/** Contact details in `text` the client did not give for the pages. */
const contactFaults = (f, field, text) => publicFaults(text,
  f.publicDetails === undefined ? undefined
    : [f.publicDetails, f.callPhone && `+${f.callPhone}`].join(' '),
  f.enquiryWhatsapp)
  .map((fault) => ({ field, fault }));

export function englishFaults(page, f) {
  return (a) => {
    const out = copyFaults({ heading: a.heading, english: a.english,
      ctaLabel: a.ctaLabel, titleEn: a.titleEn,
      descriptionEn: a.descriptionEn }, f);
    for (const k of ['heading', 'english', 'ctaLabel', 'titleEn',
      'descriptionEn']) {
      if (!String(a[k] ?? '').trim()) out.push({ field: k,
        fault: 'is empty' });
    }
    if (isHome(page) && a.heading !== f.concept.headline.en) {
      out.push({ field: 'heading', fault: 'is not the picked headline' });
    }
    return [...out, ...ctaFaults(page, f, a),
      ...productFaults(f, page, a.english),
      ...resultFaults(f, a.english),
      ...footerFaults(page, f, a.english),
      ...namedFaults(f, page, { english: a.english }),
      ...countFaults(a.english),
      ...contactFaults(f, 'english', a.english),
      ...shapeFaults(a.english, { heading: a.heading,
        home: isHome(page) }).map((x) => ({ field: 'english', fault: x }))];
  };
}

/** The sections the English has; none to match when there is none. */
const countOf = (en) => (en.english === undefined ? undefined
  : sectionsOf(en.english));
const arabicShape = (page, en, text) => shapeFaults(text, {
  count: countOf(en), home: isHome(page) });
const headline = (page, en, text) => (isHome(page)
  ? headlineFaults(en.arabicHeadline, text) : []);

const engineFields = (f, en, a) => engineFaults(
  pageLines(en, a, LINES).lines,
  f.client).map((fault) => ({ field: engineFieldOf(fault), fault }));

/** One Arabic term for one concept. */
const QUOTE_SLIPS = /تسعيرة|تسعيرات|اقتباس|كوتيشن/;

export const arabicFaults = (f, page, en) => (a) => {
  const out = copyFaults({ arabic: a.arabic, ctaLabelAr: a.ctaLabelAr,
    titleAr: a.titleAr, descriptionAr: a.descriptionAr }, f);
  for (const k of ['arabic', 'gloss', 'ctaLabelAr', 'titleAr',
    'descriptionAr']) {
    if (!String(a[k] ?? '').trim()) out.push({ field: k, fault: 'is empty' });
  }
  for (const i of actionsOn(page, f).keys()) {
    const k = `${ctaKey(i)}Ar`;
    if (i && !String(a[k] ?? '').trim()) out.push({ field: k,
      fault: 'is empty' });
  }
  if (!/[\u0600-\u06FF]/.test(a.arabic ?? '')) out.push({ field: 'arabic',
    fault: 'holds no Arabic' });
  if (QUOTE_SLIPS.test(a.arabic ?? '')) out.push({ field: 'arabic',
    fault: 'calls a quote something else: the term is «عرض سعر»' });
  return [...out, ...engineFields(f, en, a),
    ...namedFaults(f, page,
    { arabic: a.arabic }), ...footerFaultsOf(f, page, { arabic: a.arabic }),
  ...headline(page, en, a.arabic), ...arabicShape(page, en, a.arabic)
      .map((x) => ({ field: 'arabic', fault: x }))];
};

export const keyFor = (name) => slugOf(name).slice(1).replace(/\W+/g, '-')
  || 'home';
export const stepOf = (name) =>
  `website-copy${slugOf(name).replaceAll('/', '-')}`;
export const HOME_STEP = stepOf('home');

/** The page's Arabic as one group of the gate's batch: its corrected
 * lines are kept, and they meet the same rules as the writer's own. */
export function pageGroup(f, step, en, ar) {
  const signed = step === HOME_STEP ? f.concept.headline.ar : null;
  const { page, lines } = pageLines(en, ar, LINES);
  const rebuilt = (back) => ({ ...ar, arabic: page.join(back),
    ...Object.fromEntries(back.filter((l) => LINES.includes(l.id))
      .map((l) => [l.id, l.ar])) });
  const check = (back) => {
    const { gloss, ...shown } = rebuilt(back);
    return [...faultLines(copyFaults(shown, f)),
      ...faultLines(signed === null ? []
        : headlineFaults(signed, shown.arabic)),
      ...shapeFaults(shown.arabic, { count: countOf(en),
        home: step === HOME_STEP })];
  };
  return { lines, check, rebuilt };
}

export function pageRow({ name, en, ar }, f) {
  const home = name.toLowerCase() === 'home';
  const t = (v) => String(v).trim();
  // with no English the page keeps the signed brief's own name
  return { heading: t(en?.heading ?? name), path: slugOf(name),
    purpose: `The ${name} page of the signed brief.`,
    text: textOf({ ...(en ? { english: t(en.english),
      titleEn: t(en.titleEn), descriptionEn: t(en.descriptionEn) } : {}),
      ...(ar ? { arabic: t(ar.arabic),
        titleAr: t(ar.titleAr), descriptionAr: t(ar.descriptionAr) }
        : {}) }),
    ...(ar ? { gloss: t(ar.gloss) } : {}),
    callsToAction: callsOf(name, f, en, ar),
    evidence: home && f.concept.message ? ['c1'] : [] };
}
