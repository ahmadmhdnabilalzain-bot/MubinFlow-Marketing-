// One returned page (W-SITE-DOCS): the writer gets the page as it was and
// the points about it, changes only what they name, in one call for both
// languages, and meets the same checks as a first version.
import { pageMeant } from './site-product-page.mjs';
import { pageReader, seatRepaired } from './site-seat.mjs';
import {
  ROLE, RULES, arabicFaults, englishFaults, englishTask, keyFor, pageGroup,
  pageRow, stepOf,
} from './site-copy-page.mjs';
import { listed } from './site-copy-points.mjs';
import { ctaKey } from './site-cta.mjs';
import { fieldsOf } from './site-page-text.mjs';

/** The row of the document as the writer's own fields. */
export function answerOf(row) {
  const labels = row.callsToAction.map((c) => c.label);
  const keys = (end) => Object.fromEntries(labels.map((l, i) =>
    [`${ctaKey(i)}${end ? 'Ar' : ''}`, l?.[end ? 'ar' : 'en']]));
  const { english, arabic, titleEn, descriptionEn, titleAr, descriptionAr }
    = fieldsOf(row);
  return { heading: row.heading, english, ...keys(false),
    titleEn, descriptionEn, arabic, ...keys(true),
    titleAr, descriptionAr };
}

const AGAIN = 'This page was returned by its reviewers. Change only what '
  + 'the points name, and what breaks a rule above, and keep every other '
  + 'word as it is, in both '
  + 'languages. `arabic` keeps the English shape and addresses the reader '
  + 'in the plural, each paragraph under a heading (aim 40 to 60 words). '
  + 'Code adds the questions and answers, the home sections, the footer '
  + 'and the form: write none of them into the page. '
  + 'Answer one JSON object with the same keys as PREVIOUS.';

/** What a page row of the document breaks today. */
export const pageFaults = (f, name, row) => faultsOf(f, name)(
  answerOf(row));

const faultsOf = (f, name) => (a) => [...englishFaults(name, f)(a),
  ...arabicFaults(f, name, { ...a,
    arabicHeadline: f.concept.headline.ar })({ ...a, gloss: '-' })];

/** The revised page, its Arabic not yet gated. */
export async function revisedPage(ctx, f, row, name, points, version) {
  const a = await seatRepaired(ctx, { role: ROLE, system: RULES, facts: f,
    step: `revise-${keyFor(name)}-v${version}`,
    task: `${englishTask(name, f).split('\nAnswer {')[0]}\n${AGAIN}\n`
      + `Points:\n${listed(points)}\n[PREVIOUS]\n${
        JSON.stringify(answerOf(row))}\n[END PREVIOUS]` },
  async (x) => pageMeant(pageReader(ctx), f, name,
    faultsOf(f, name)(x), x.english));
  return { name, row, answer: a, group: { key: keyFor(name),
    step: stepOf(name), ...pageGroup(f, stepOf(name), a, a) } };
}

/** The page's new row from the gate's lines; its gloss is the old one
 * until the final Arabic is known. */
export function revisedRow(f, page, gated) {
  const ar = page.group.rebuilt(gated);
  const row = pageRow({ name: page.name, en: page.answer,
    ar: { ...ar, gloss: page.row.gloss } }, f);
  return { ...row, evidence: page.row.evidence };
}
