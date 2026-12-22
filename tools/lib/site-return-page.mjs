// One returned page (W-SITE-DOCS): the writer gets the page as it was and
// the points about it, changes only what they name, in one call for both
// languages, and meets the same checks as a first version.
import { seatRepaired } from './site-seat.mjs';
import {
  ROLE, RULES, arabicFaults, englishFaults, englishTask, keyFor, pageGroup,
  pageRow, stepOf,
} from './site-copy-page.mjs';
import { listed } from './site-copy-points.mjs';

/** The row of the document as the writer's own fields. */
export function answerOf(row) {
  const [one, two] = row.callsToAction.map((c) => c.label);
  const { titleEn, descriptionEn, titleAr, descriptionAr } = row.seo;
  return { heading: row.heading, english: row.english,
    ctaLabel: one?.en, ...(two ? { ctaLabel2: two.en } : {}),
    titleEn, descriptionEn, arabic: row.arabic, ctaLabelAr: one?.ar,
    ...(two ? { ctaLabel2Ar: two.ar } : {}), titleAr, descriptionAr };
}

const AGAIN = 'This page was returned by its reviewers. Change only what '
  + 'the points name, and what breaks a rule above, and keep every other '
  + 'word as it is, in both '
  + 'languages. `arabic` keeps the English shape and addresses the reader '
  + 'in the plural. Answer one JSON object with the same keys as PREVIOUS.';

const faultsOf = (f, name) => (a) => [...englishFaults(name, f)(a),
  ...arabicFaults(f, name, { ...a,
    arabicHeadline: f.concept.headline.ar })({ ...a, gloss: '-' })];

/** The revised page, its Arabic not yet gated. */
export async function revisedPage(ctx, f, row, name, points, version) {
  const a = await seatRepaired(ctx, { role: ROLE, system: RULES, facts: f,
    step: `revise-${keyFor(name)}-v${version}`,
    task: `${englishTask(name, f).split('\nAnswer {')[0]}\n${AGAIN}\n`
      + `Points:\n${listed(points)}\n[PREVIOUS]\n${
        JSON.stringify(answerOf(row))}\n[END PREVIOUS]` }, faultsOf(f, name));
  return { name, row, answer: a, group: { key: keyFor(name),
    step: stepOf(name), ...pageGroup(f, stepOf(name), a, a) } };
}

/** The page's new row from the gate's lines; the gloss is kept only
 * where the Arabic is the same, else `gloss` says it again. */
export function revisedRow(f, page, gated, gloss) {
  const ar = page.group.rebuilt(gated);
  const row = pageRow({ name: page.name, en: page.answer,
    ar: { ...ar, gloss: gloss ?? page.row.gloss } }, f);
  return { ...row, evidence: page.row.evidence };
}
