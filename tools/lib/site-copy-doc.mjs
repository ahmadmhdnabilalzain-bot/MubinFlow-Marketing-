// website-copy (W-SITE-DOCS): every confirmed page, English first, then
// Arabic through the Arabic gate. Pages are written side by side from
// one fact sheet, so they agree; each answer is checked and kept.
import { conceptOf } from './website-makers.mjs';
import { engineFaults } from './site-engine-check.mjs';
import { LINES, engineFieldOf } from './site-arabic-fields.mjs';
import { rivalsOf } from './concept-rivals.mjs';
import { copyRecord } from './site-copy-record.mjs';
import { englishOfScreen, firstScreenDraft } from './site-first-screen.mjs';
import { turnsDraft } from './site-turns.mjs';
import { contactFormDraft } from './site-contact-form.mjs';
import {
  legalChanges, legalOpenItems,
} from './site-legal-offer.mjs';
import { envelopeOf, openItem, today } from './site-doc-frame.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import {
  arabicItem, englishOnly, legalItem, legalLines, legalRow, missingLegal,
} from './site-legal.mjs';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { gateGroups, gateOnce, pageLines } from './site-gate-lines.mjs';
import { SHAPE, sectionsOf, shapeFaults } from './site-copy-shape.mjs';
import {
  countFaults, footerFaultsOf, namedFaults,
} from './site-page-checks.mjs';
import {
  actionsOn, callsOf, ctaFaults, ctaRule, secondAr,
} from './site-cta.mjs';
import { productOf } from './site-rows.mjs';
import { sized } from './site-sentences.mjs';
import { headlineFaults } from './site-headline.mjs';
import { seatRepaired } from './site-seat.mjs';
import { headlineAr } from './site-sheet-doc.mjs';

const ROLE = 'copywriter';
const RULES = 'Write website copy for a UAE business. Use only the facts '
  + 'given: invent no figure, client or quote. Name only live products, '
  + 'never "coming soon". No price. Never write CRM or ERP. '
  + '"smart" may lead; AI '
  + 'at most once in a page and never in a heading. No compliance or '
  + 'certification claim. UAE only. Write a product name exactly as '
  + 'listed under `live`, never a shorter form of it. '
  + 'Answer one JSON object, nothing else.';

const isHome = (page) => page.toLowerCase() === 'home';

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

const englishTask = (page, f) => `Page "${page}".${homeRule(page, f)}${
  aboutRule(page, f)}${ctaRule(page, f)}\n${
  SHAPE}\n\`english\` holds that whole text.`
  + `\nAnswer {"heading","english","ctaLabel",`
  + `"titleEn" (60),"descriptionEn" (160)}.`;

const arabicTask = (page, en, f) => `Page "${page}". Write it in Modern `
  + 'Standard Arabic, meaning for meaning, names kept in Latin letters.'
  + '\n`arabic` keeps the English shape: the same "# " line, the same '
  + '"## " sections in the same order, each with its paragraph of 40 to '
  + '60 words.' + secondAr(page, f)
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
  + '"ctaLabelAr","titleAr" (60),"descriptionAr" (160)}.\n'
  + `[ENGLISH]\n${JSON.stringify(en)}\n[END ENGLISH]`;

/** The contract's sizes. Over one goes back for repair: nothing is
 * ever cut. */
const MAX = { heading: 120, english: 2000, arabic: 2000, gloss: 2000,
  ctaLabel: 160, ctaLabelAr: 160, titleEn: 60, titleAr: 60,
  descriptionEn: 160, descriptionAr: 160 };
const sizeFaults = (parts) => Object.entries(MAX)
  .filter(([k, n]) => String(parts[k] ?? '').trim().length > n)
  .map(([k, n]) => ({ field: k, fault: `is over ${n} characters` }));

function englishFaults(page, f) {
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
    return [...out, ...sizeFaults(a), ...ctaFaults(page, f, a),
      ...footerFaults(page, f, a.english),
      ...namedFaults(f, page, { english: a.english }),
      ...countFaults(a.english),
      ...shapeFaults(a.english, { heading: a.heading,
        home: isHome(page) }).map((x) => ({ field: 'english', fault: x }))];
  };
}

const arabicShape = (page, en, text) => shapeFaults(text, {
  count: sectionsOf(en.english), home: isHome(page) });
const headline = (page, en, text) => (isHome(page)
  ? headlineFaults(en.arabicHeadline, text) : []);

const engineFields = (f, en, a) => engineFaults(
  pageLines(en, a, LINES).lines,
  f.client).map((fault) => ({ field: engineFieldOf(fault), fault }));

const arabicFaults = (f, page, en) => (a) => {
  const out = copyFaults({ arabic: a.arabic, ctaLabelAr: a.ctaLabelAr,
    titleAr: a.titleAr, descriptionAr: a.descriptionAr }, f);
  for (const k of ['arabic', 'gloss', 'ctaLabelAr', 'titleAr',
    'descriptionAr']) {
    if (!String(a[k] ?? '').trim()) out.push({ field: k, fault: 'is empty' });
  }
  if (actionsOn(page, f).length > 1 && !String(a.ctaLabel2Ar ?? '').trim()) {
    out.push({ field: 'ctaLabel2Ar', fault: 'is empty' });
  }
  if (!/[\u0600-\u06FF]/.test(a.arabic ?? '')) out.push({ field: 'arabic',
    fault: 'holds no Arabic' });
  return [...out, ...sizeFaults(a), ...engineFields(f, en, a),
    ...namedFaults(f, page,
    { arabic: a.arabic }), ...footerFaultsOf(f, page, { arabic: a.arabic }),
  ...headline(page, en, a.arabic), ...arabicShape(page, en, a.arabic)
      .map((x) => ({ field: 'arabic', fault: x }))];
};

const keyFor = (name) => slugOf(name).slice(1).replace(/\W+/g, '-')
  || 'home';
const stepOf = (name) =>
  `website-copy${slugOf(name).replaceAll('/', '-')}`;
const HOME_STEP = stepOf('home');

/** The page's Arabic as one group of the gate's batch: its corrected
 * lines are kept, and they meet the same rules as the writer's own. */
function pageGroup(f, step, en, ar) {
  const signed = step === HOME_STEP ? f.concept.headline.ar : null;
  const { page, lines } = pageLines(en, ar, LINES);
  const rebuilt = (back) => ({ ...ar, arabic: page.join(back),
    ...Object.fromEntries(back.filter((l) => LINES.includes(l.id))
      .map((l) => [l.id, l.ar])) });
  const check = (back) => {
    const { gloss, ...shown } = rebuilt(back);
    return [...faultLines(copyFaults(shown, f)),
      ...faultLines(sizeFaults(shown)),
      ...faultLines(signed === null ? []
        : headlineFaults(signed, shown.arabic)),
      ...shapeFaults(shown.arabic, { count: sectionsOf(en.english),
        home: step === HOME_STEP })];
  };
  return { lines, check, rebuilt };
}

async function writePage(ctx, f, name) {
  const step = stepOf(name);
  const spec = { role: ROLE, system: RULES, facts: f };
  const en = await seatRepaired(ctx, { ...spec, step: `${step}-en`,
    task: englishTask(name, f) }, englishFaults(name, f));
  const ar = await seatRepaired(ctx, { ...spec, step: `${step}-ar`,
    task: arabicTask(name, en, f) }, arabicFaults(f, name,
    { ...en, arabicHeadline: f.concept.headline.ar }));
  return { name, en, group: { key: keyFor(name),
    step, ...pageGroup(f, step, en, ar) } };
}

/** Which field of the page each legal label becomes. */
const LABEL = { title: 'titleAr', cta: 'ctaLabelAr', notice: 'arabic' };

/** Every label sent comes back, and meets an ordinary page's rules. */
const labelFaults = (f, sent) => (back) => {
  const said = Object.fromEntries(sent.map(({ id }) => [LABEL[id],
    String(back.find((l) => l.id === id)?.ar ?? '').trim()]));
  return [...Object.entries(said).filter(([, v]) => !v)
    .map(([k]) => `${k}: did not come back`),
  ...faultLines(copyFaults(said, f)), ...faultLines(sizeFaults(said))];
};

/** A legal page's group: the client's text as filed, our Arabic labels. */
function legalGroup(ctx, f, name) {
  const sent = legalLines(f, name);
  return { name, group: { key: keyFor(name), step: stepOf(name),
    lines: sent, check: labelFaults(f, sent) } };
}

/** A legal page alone through the gate. */
export async function legalPage(ctx, f, name) {
  const { group } = legalGroup(ctx, f, name);
  return { name, lines: await gateOnce(ctx, stepOf(name), group.lines,
    group.check) };
}

/** Every page's Arabic in one gate call. */
async function gatedPages(ctx, drafts) {
  const said = await gateGroups(ctx, 'website-copy-pages',
    drafts.map((d) => d.group));
  return new Map(drafts.map(({ name, en, group }) => {
    const lines = said.get(group.key);
    return [name, { name, en, lines, ar: group.rebuilt?.(lines) }];
  }));
}

function pageRow({ name, en, ar }, f) {
  const home = name.toLowerCase() === 'home';
  const t = (v) => String(v).trim();
  return { heading: t(en.heading), path: slugOf(name),
    purpose: `The ${name} page of the signed brief.`,
    english: t(en.english), arabic: t(ar.arabic), gloss: t(ar.gloss),
    callsToAction: callsOf(name, f, en, ar),
    seo: { titleEn: t(en.titleEn), descriptionEn: t(en.descriptionEn),
      titleAr: t(ar.titleAr), descriptionAr: t(ar.descriptionAr) },
    evidence: home && f.concept.message ? ['c1'] : [] };
}

const claimsOf = (f, claim) => (claim ? [{ id: 'c1', claim,
  type: 'fact', evidence:
  'The concept the client picked, built on the signed brief',
checked: today(), confidence: 'confirmed', status: 'supported',
approver: 'client' }] : []);

/** The writer's brief as the document keeps it, whole sentences. */
async function briefOf(ctx, f) {
  const at = (field, text, max) => sized(ctx, f, { field, max,
    must: [text] });
  const acts = actionsOn('home', f).map((p) => `${p.label} (${p.name}).`);
  return { concept: await at('concept', f.concept.centralIdea, 500),
    reader: await at('reader', f.offerWords || f.sector, 500),
    singleAction: await at('single-action',
      acts.join(' ') || f.action, 200),
    arabic: { register: 'msa', digits: 'western',
      address: 'Plural, to the business.' } };
}

/** The first screen, the tour lines and the form, in one gate call. */
async function screensAndTurns(ctx, f, concept, h1) {
  const parts = [await firstScreenDraft(ctx, f, concept, h1),
    await turnsDraft(ctx, f, concept), await contactFormDraft(ctx, f)];
  const said = await gateGroups(ctx, 'website-copy-screens',
    parts.filter(Boolean).map((p) => p.group));
  return parts.map((p) => p?.build(said.get(p.group.key)));
}

export async function websiteCopy(order, given, seats) {
  const ctx = { ...seats, gateRecords: new Set() };
  // a line the concept lacks is refused before any seat is paid
  const concept = conceptOf(order);
  englishOfScreen(concept);
  const f = { ...given, concept: { ...given.concept, headline:
    { ...given.concept.headline, ar: await headlineAr(ctx, given) } } };
  // every page at once; a failure waits for the others, so none is paid
  // for again on the next run
  const wanted = f.pages.filter((p) => !missingLegal(f, p));
  const done = await Promise.allSettled(wanted.map((p) =>
    (LEGAL.test(p) ? legalGroup : writePage)(ctx, f, p)));
  const bad = done.filter((d) => d.status === 'rejected');
  if (bad.length > 0) throw new Error(bad.map((b) => b.reason.message)
    .join(' | '));
  const byName = await gatedPages(ctx, done.map((d) => d.value));
  const claim = f.concept.message && f.pages.some(isHome)
    ? await sized(ctx, f, { field: 'claim', max: 200,
      must: [f.concept.message] }) : '';
  const pages = wanted.map((p) => (LEGAL.test(p)
    ? legalRow(f, p, byName.get(p).lines) : pageRow(byName.get(p), f)));
  const h1 = /^# (.+)$/m.exec(pages.find((p) => p.path === '/')?.arabic
    ?? '')?.[1];
  const [screen, turns, form] = await screensAndTurns(ctx, f, concept, h1);
  const changes = await legalChanges(ctx, f);
  const brief = { ...await briefOf(ctx, f),
    ...copyRecord(order, f, rivalsOf(order), ctx.gateRecords) };
  const body = { brief, pages,
    ...(turns ? { turns } : {}),
    ...(screen ? { firstScreen: screen } : {}),
    ...(form ? { contactForm: form } : {}),
    ...(changes.length ? { legalChanges: changes } : {}),
  claimsList: claimsOf(f, claim), selfCheck: { preHandoffChecklistResult:
    'Code checked every page: facts, live products, prices, names, AI '
    + 'mention, claims, UAE; Arabic passed the Arabic gate.' } };
  const envelope = envelopeOf('website-copy', order,
    [...f.pages
      .filter((p) => missingLegal(f, p))
      .map((p) => openItem(legalItem(p))), ...f.pages
      .filter((p) => englishOnly(f, p))
      .map((p) => openItem(arabicItem(p))),
    ...legalOpenItems(changes).map((x) => openItem(x))], f.versions);
  return { document: { envelope: { ...envelope, handOff: [{ to:
    'web-developer', by: today(), next: 'Build the pages and the first '
    + 'screen from this copy, both languages, Arabic mirrored.' }] }, body } };
}
