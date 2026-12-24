// The creative director's review of named pages, in one call. A page
// under the floor goes back to its writer once, with the reasons.
import { stepLifted } from './generation-lift.mjs';
import { reviewHeld } from './gen-loop-config.mjs';
import { SCORE_FLOOR, scoreOf } from './make-rules.mjs';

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
  + '"SCORE: n/100", then what is weak and what would fix it, naming the '
  + 'words. 90 or more means it can go to the client as it stands.',
  ...pages.map((p) => `[PAGE ${p.name}]\n${briefs[p.name] ?? ''}\n`
    + `${JSON.stringify(p.en)}\n[END PAGE]`),
].join('\n\n');

/** `io.ask(pages)` returns the review's text; `io.rewrite(name, why)`
 * the page written again. `had`: the record of an earlier review. */
export async function reviewPages(pages, had, io) {
  const said = await io.ask(pages);
  const rows = scoresIn(said, pages.map((p) => p.name));
  const sentBack = [...had.sentBack ?? []];
  const next = [...pages];
  for (const [i, row] of rows.entries()) {
    if (row.score >= SCORE_FLOOR || sentBack.includes(row.name)) continue;
    next[i] = await io.rewrite(row.name, row.reasons);
    sentBack.push(row.name);
  }
  const scores = Object.fromEntries(rows.map((r) => [r.name, r.score]));
  return { pages: next, said, record: { scores, sentBack } };
}
