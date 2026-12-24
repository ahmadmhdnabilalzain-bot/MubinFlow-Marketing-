// The creative director's review of named pages, in one call. A page
// under the floor goes back to its writer once, with the reasons.
import { stepLifted } from './generation-lift.mjs';
import { reviewHeld } from './gen-loop-config.mjs';
import { SCORE_FLOOR, scoreOf } from './make-rules.mjs';
import { baselineOf, verdictsOf } from './copy-faults.mjs';

/** Why the review may not run under the owner's hold, or null. */
export const reviewBlocked = (cfg, orderId, root) => (!reviewHeld(cfg)
  || stepLifted(cfg, orderId, 'website-copy', root) ? null
  : `held (4ua): a review of ${orderId}'s website-copy needs the owner's `
    + 'lift in org/gen-loop.json');

/** Each page's score and the reasons under its `## name` heading. */
export function scoresIn(text, names) {
  const parts = new Map(String(text).split(/^## +/m).slice(1).map((s) => {
    const [head, ...rest] = s.split('\n');
    return [head.trim().replace(/^"|"$/g, ''), rest.join('\n').trim()];
  }));
  return names.map((name) => {
    const reasons = parts.get(name);
    const score = scoreOf(reasons);
    if (score === null) throw new Error(`review: no score for ${name}`);
    return { name, score, reasons };
  });
}

export const reviewTask = (pages, briefs) => [
  'Review each page below as its creative director, before a client sees '
  + 'it. Judge: does it answer a buyer\'s questions, is every claim one '
  + 'the facts support, does it name anything not built, is it specific '
  + 'rather than generic, is it as strong as the best sites in its sector.',
  'For each page answer under a heading "## <page name>", first line '
  + '"SCORE: n/100", then each fault numbered 1., 2., and what would fix '
  + 'it, naming the words. 90 or more means it can go to the client.',
  ...pages.map((p) => `[PAGE ${p.name}]\n${briefs[p.name] ?? ''}\n`
    + `${JSON.stringify(p.en)}\n[END PAGE]`),
].join('\n\n');

/** The writer's own refusal of its answer (site-seat); anything else is
 * a failure of the run. */
const REFUSED = /still wrong after \d+ repairs/;

/** One page back to its writer: the page as it now stands, and why the
 * writer refused its own text, if it did. */
async function sendBack(page, why, rewrite) {
  try { return { page: await rewrite(page.name, why) }; } catch (e) {
    if (!REFUSED.test(e.message)) throw e;
    return { page, refused: e.message };
  }
}

/** The faults still open after these rows, for the review after this. */
const nextBaseline = (rows, base) => (base
  ? Object.fromEntries(rows.map((r) => [r.name, { points: base[r.name].points,
    faults: [...r.open, ...r.added] }]))
  : baselineOf(Object.fromEntries(rows.map((r) => [r.name, r]))));

/** `io.ask(pages)` returns the review's text, against `io.baseline`'s
 * named faults when an earlier review gave them; `io.rewrite(name, why)`
 * the page written again; `io.save(record, pages)` files both as they
 * come. `had`: the record of an earlier review. */
export async function reviewPages(pages, had, io) {
  const said = await io.ask(pages);
  const rows = io.baseline ? verdictsOf(said, pages, io.baseline)
    : scoresIn(said, pages.map((p) => p.name));
  const scores = Object.fromEntries(rows.map((r) => [r.name, r.score]));
  const record = { scores, sentBack: [...had.sentBack ?? []],
    refused: {} };
  const next = [...pages];
  io.save?.(record, next);
  for (const [i, row] of rows.entries()) {
    if (row.score >= SCORE_FLOOR || record.sentBack.includes(row.name)) {
      continue;
    }
    const got = await sendBack(next[i], row.reasons, io.rewrite);
    next[i] = got.page;
    record.sentBack.push(row.name);
    if (got.refused) record.refused[row.name] = got.refused;
    io.save?.(record, next);
  }
  return { pages: next, said, record,
    baseline: nextBaseline(rows, io.baseline) };
}
