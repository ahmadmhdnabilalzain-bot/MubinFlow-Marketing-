// The first screen, the tour lines and the contact form of a returned
// copy (W-SITE-DOCS): each is a list of lines. The writer answers only
// the lines the points change; only those go to the Arabic gate.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { pairedFaults } from './site-engine-check.mjs';
import { seatRepaired } from './site-seat.mjs';
import { listed } from './site-copy-points.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;
const MAX = 600;

/** Each part as [id, { en, ar }], in the field's own objects. */
export const LINES_OF = {
  firstScreen: (s) => [['lead', s.lead], ['live', s.liveMark],
    ...(s.demoLabel ? [['demo', s.demoLabel]] : []), ...s.actions.map((a, i) =>
      [`action-${i + 1}`, a.label]),
    ...s.menu.map((m, i) => [`menu-${i + 1}`, m])],
  turns: (turns) => turns.map((t, i) => [`turn-${i + 1}`, t.line]),
  contactForm: (form) => Object.entries(form),
  home: (h) => [['about-heading', h.about.heading],
    ['about-text', h.about.text], ['closing', h.closing.heading],
    ...h.products.map((p, i) => [`line-${i + 1}`, p.line])],
  faq: (faq) => faq.flatMap((x, i) => [[`q-${i + 1}`, x.question],
    [`a-${i + 1}`, x.answer]]),
};

const RULES = 'A reviewer returned these lines of a UAE business website. '
  + 'Correct the Arabic of only the lines the points are about: Modern '
  + 'Standard Arabic, meaning for meaning, the reader addressed in the '
  + 'plural, names in Latin letters. The English stays. Answer one JSON '
  + 'object {"lines":[{"id","ar"}]}, only the lines you change.';

const faultsOf = (f, sent) => (a) => list(a.lines).flatMap(({ id, ar }) => {
  const line = sent.find((l) => l.id === id);
  if (!line) return [`${id}: is not a line of this part`];
  if (!ARABIC.test(ar ?? '')) return [`${id}: has no Arabic line`];
  if (ar.length > MAX) return [`${id}: is over ${MAX} characters`];
  return [...faultLines(copyFaults({ [id]: ar }, f)),
    ...pairedFaults([line], [{ id, ar }], f.client)];
}).map((fault) => ({ field: 'lines', fault }));

/** The revised lines of one part as a gate group, and `build`, which
 * gives the field back with the gate's lines in it. */
export async function revisedLines(ctx, f, part, field, points, version,
  key = part) {
  const copy = structuredClone(field);
  const sent = LINES_OF[part](copy)
    .map(([id, { en, ar }]) => ({ id, en, ar }));
  const a = await seatRepaired(ctx, { role: 'arabic-editor', system: RULES,
    step: `revise-${key}-v${version}`, facts: f,
    task: `Points:\n${listed(points)}\n[LINES]\n${JSON.stringify(sent)}\n`
      + '[END LINES]' }, faultsOf(f, sent));
  const lines = sent.map((l) => ({ ...l,
    ar: list(a.lines).find((x) => x.id === l.id)?.ar ?? l.ar }));
  const build = (gated) => {
    for (const [id, line] of LINES_OF[part](copy)) {
      line.ar = gated.find((g) => g.id === id).ar.trim();
    }
    return copy;
  };
  return { build, group: { key, step: key, lines,
    check: (back) => faultsOf(f, sent)({ lines: back })
      .map((x) => x.fault) } };
}
