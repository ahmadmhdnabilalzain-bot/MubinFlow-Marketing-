// The creative director's review of named pages, in one call. A page
// under the floor goes back to its writer with the reasons, and the
// director reads it again (copy-review-talk) until it is confirmed.
import { fileHeld } from './held-file.mjs';
import { changeRows } from './held-rows.mjs';
import { stillHolds } from './talk-state.mjs';
import { stepLifted } from './generation-lift.mjs';
import { reviewHeld } from './gen-loop-config.mjs';
import { SCORE_FLOOR, scoreOf } from './make-rules.mjs';
import { baselineOf, verdictsOf } from './copy-faults.mjs';
import { askedOf, copyTalk, isSettled, sendBack }
  from './copy-review-talk.mjs';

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

/** The faults still open after these rows, for the review after this. */
const nextBaseline = (rows, base) => (base
  ? Object.fromEntries(rows.map((r) => [r.name, { points: base[r.name].points,
    faults: [...r.open, ...r.added] }]))
  : baselineOf(Object.fromEntries(rows.map((r) => [r.name, r]))));

/** A talk an earlier run left open is finished first; nothing is
 * reviewed again meanwhile. */
async function resumed(pages, had, io) {
  const record = structuredClone(had);
  const next = [...pages];
  await copyTalk(record, next, io);
  return { pages: next, said: '', record, baseline: record.baseline };
}

/** `io.ask(pages)` returns the review's text, against `io.baseline`'s
 * named faults when an earlier review gave them; `io.rewrite(name, why)`
 * the page written again; `io.confirm(pages, faults, refused)` the
 * director's reading of those; `io.rule` and `io.have` the talk that
 * goes up; `io.save(record, pages)` files both as they come. `had`: the
 * record of an earlier review. */
const marked = (rows) => rows.some((r) => r.score < SCORE_FLOOR);
const rowOf = (t, order) => ({ kind: 'held', order, matter: t.id,
  seat: 'copywriter', to: 'account-manager',
  why: `replaced, not yet judged: ${t.id}. The page came back unchanged.` });

export async function reviewPages(pages, had, io) {
  const holding = stillHolds(had.talks);
  if (holding.some((t) => !t.replacedBy)) return resumed(pages, had, io);
  // only replaced talks hold: nobody has judged these pages, so they are
  // read anew, and nothing an old ruling settled stands. The pages' rounds
  // are kept: a fault seen a third time is the manager's again
  const anew = holding.length > 0;
  // asked once since the release, and no new page came: it waits
  if (anew && had.asked === JSON.stringify(pages)) {
    return { pages, said: '', record: had, baseline: had.baseline };
  }
  const said = await io.ask(pages);
  const rows = io.baseline ? verdictsOf(said, pages, io.baseline)
    : scoresIn(said, pages.map((p) => p.name));
  const scores = Object.fromEntries(rows.map((r) => [r.name, r.score]));
  const record = { scores, sentBack: [...had.sentBack ?? []],
    refused: {}, talks: [...had.talks ?? []], open: {},
    // the faults a ruling settled, and each page's rounds since its last
    settled: anew ? [] : [...had.settled ?? []],
    rounds: { ...had.rounds } };
  const next = [...pages];
  io.save?.(record, next);
  for (const [i, row] of rows.entries()) {
    if (row.score >= SCORE_FLOOR) continue;
    // a fault a ruling settled opens no talk; a new one reaches the writer
    const asked = askedOf(row, io.baseline);
    const faults = asked.faults.filter((f) => !isSettled(record, row.name, f));
    if (!faults.length) continue;
    record.open[row.name] = { ...asked, faults };
    record.rounds[row.name] = (record.rounds[row.name] ?? 0) + 1;
    const why = faults.length === asked.faults.length
      ? row.reasons : faults.join(' ');
    const got = await sendBack(next[i], why, io.rewrite);
    next[i] = got.page;
    record.sentBack.push(row.name);
    if (got.refused) record.refused[row.name] = got.refused;
    io.save?.(record, next);
  }
  record.baseline = nextBaseline(rows, io.baseline);
  // the same pages again answer nothing: no talk opens on them, and the
  // replaced one still holds
  if (anew && marked(rows)
    && JSON.stringify(next) === JSON.stringify(pages)) {
    record.asked = JSON.stringify(pages);
    io.save?.(record, next);
    if (io.home) fileHeld(io.home.rows, rowOf(holding[0], io.home.job));
    return { pages: next, said, record, baseline: record.baseline };
  }
  if (Object.keys(record.open).length > 0) await copyTalk(record, next, io);
  else if (anew && !marked(rows)) {
    // new pages read with nothing to send back: judged, and the row goes
    for (const t of record.talks) {
      if (t.replacedBy) t.judged = true;
    }
    io.save?.(record, next);
    if (io.home) {
      for (const t of holding) {
        changeRows(io.home.rows, io.home.job, t.id, () => null);
      }
    }
  }
  return { pages: next, said, record, baseline: record.baseline };
}
