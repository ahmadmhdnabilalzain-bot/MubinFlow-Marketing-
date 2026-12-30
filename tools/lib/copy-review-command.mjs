// `copy-pages <order> --review --pages "A,B" --paid --job-number <n>`:
// the creative director's one review of filed pages, under the owner's
// lift and the judged-run list. The scores are filed with the order; the
// review's words stay in the job's internal folder, which git ignores.
// Pages sent back are read again by the director (copy-review-talk).
import fs from 'node:fs';
import path from 'node:path';
import { buildSystem, FORMAT_NOTE, writeReview } from '../media-review.mjs';
import { askAgain } from './ask-again.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { MODEL } from './concept-bench.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { assertJudgingOpen } from './judging-hold.mjs';
import { reviewBlocked, reviewPages, reviewTask, scoresIn }
  from './copy-review.mjs';
import { baselineOf, secondTask, verdictsOf } from './copy-faults.mjs';
import { talkSystem } from './talk-system.mjs';
import { talkProblems } from './talks.mjs';
import { writePage } from './site-copy-doc.mjs';
import { pageFacts } from './site-product-page.mjs';
import { keyOf } from './site-seat.mjs';
import { sharedStable } from './site-shared.mjs';
import { withStable } from './stable-mark.mjs';
import { jobDir, withUsage } from './usage.mjs';
import { dirOf } from './make-util.mjs';

const ACTIONS = ['judge:web-copy', 'judge:headline-hook',
  'judge:page-layout'];

/** What is true, and not built, of one page's product. */
const briefOfPage = (f, name) => {
  const own = pageFacts(f, name);
  return JSON.stringify({ true: own.productFacts, notBuilt: own.unbuilt });
};

const refusals = (refused) => Object.entries(refused).map(([page, why]) =>
  `\n\nThe writer would not rewrite ${page}: ${why}`).join('');

/** One metered call of a seat of the review and its talk. */
export const metered = (ctx, order, role, { step = 'website-copy-review',
  ...q }) => withUsage({ actions: ACTIONS, job: ctx.jobNumber, step, role,
  service: 'website', root: ctx.jobsRoot, spend: order.spend },
() => (ctx.ask ?? claudeAsk)({ channel: 'copy-review', model: MODEL,
  step: 'review', ...q }));

/** `name`: where the answer is kept; `refused`: the writer's refusals. */
function director(ctx, f, order, base, { name = 'page-review',
  refused = {} } = {}) {
  const { text } = buildSystem('creative-director',
    { business: order.businessRead?.file });
  const system = withStable(text, sharedStable(ctx,
    { facts: f, shared: true }));
  const kept = path.join(jobDir(ctx.jobsRoot, ctx.jobNumber),
    `${name}.json`);
  return async (pages) => {
    // a review already paid for on these pages is read, not bought again
    const of = keyOf(JSON.stringify(name === 'page-review' ? pages
      : [pages, base, refused]));
    const had = read(kept, {});
    if (had.of === of) return had.text;
    const briefs = Object.fromEntries(pages.map((p) =>
      [p.name, briefOfPage(f, p.name)]));
    const task = (base ? secondTask(pages, base, briefs, order.reviewDecided)
      : reviewTask(pages, briefs)) + refusals(refused) + FORMAT_NOTE;
    const names = pages.map((p) => p.name);
    const read1 = (t) => (base ? verdictsOf(t, pages, base)
      : scoresIn(t, names));
    const ask = (t) => metered(ctx, order, 'creative-director',
      { system, task: t });
    const r = await askAgain(ask, task, (t) => JSON.stringify(
      read1(t).map((s) => s.score)));
    const dir = jobDir(ctx.jobsRoot, ctx.jobNumber);
    fs.mkdirSync(dir, { recursive: true });
    writeReview(path.join(dir, `${name}.md`), {
      text: r.text, inputTokens: r.units?.tokensIn ?? 0, outputTokens:
      r.units?.tokensOut ?? 0, thoughtTokens: 0 }, r.model ?? MODEL,
<<<<<<< HEAD
    r.costUsd.toFixed(4), ['skills/creative-director/SKILL.md']);
||||||| merged common ancestors
    r.costUsd.toFixed(4), ['skills/creative-director/SKILL.md']));
=======
    r.costUsd.toFixed(4)));
>>>>>>> origin/claude/w-fourth-join
    put(kept, { of, text: r.text });
    return r.text;
  };
}

/** A side of the talk, or the manager above both, saying its words. */
const seat = (ctx, order, role, move, task) => metered(ctx, order, role,
  { system: talkSystem(role, move), task }).then((r) => r.text);

/** The manager's ruling and each side's word that it has it. */
export const talkSeatsOf = (ctx, order) => ({
  rule: (ruler, task) => seat(ctx, order, ruler, 'rule', task),
  have: (who, task) => seat(ctx, order, who, 'have', task),
});

const read = (file, none) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : none);
const put = (file, v) => fs.writeFileSync(file,
  `${JSON.stringify(v, null, 2)}\n`);

/** The named faults the pages stand against: those filed, else those of
 * the last review's words and scores; none before a first review. */
function baselineFor(ctx, had, names) {
  const dir = jobDir(ctx.jobsRoot, ctx.jobNumber);
  const filed = read(path.join(dir, 'page-review.faults.json'), null);
  if (filed) return filed;
  const last = read(path.join(dir, 'page-review.json'), null);
  if (!last || !had.scores) return undefined;
  return baselineOf(Object.fromEntries(scoresIn(last.text, names)
    .map((r) => [r.name, { score: had.scores[r.name], reasons: r.reasons }])));
}

/** `filed`: every filed page; only the named ones are reviewed. */
export async function reviewNamed({ ctx, f, order, orderFile, names }) {
  const why = reviewBlocked(loopConfig(), order.orderId);
  if (why) throw new Error(why);
  assertJudgingOpen('the review of the copy pages', order.orderId);
  const docs = path.join(dirOf(orderFile), 'docs');
  const out = path.join(docs, 'website-copy-pages.json');
  const record = path.join(docs, 'website-copy-pages-review.json');
  const filed = read(out, { pages: [] }).pages;
  const pages = names.map((n) => filed.find((p) => p.name === n));
  if (pages.includes(undefined)) {
    throw new Error('review: a named page has not been written');
  }
  const had = read(record, {});
  const of = keyOf(JSON.stringify(pages));
  if (had.of === of && talkProblems(had.talks).length === 0) {
    console.log('already reviewed as these pages stand');
    return had.scores;
  }
  const base = baselineFor(ctx, had, names);
  const got = await reviewPages(pages, had, {
    baseline: base,
    home: { rows: orderFile, job: ctx.jobNumber },
    ask: director(ctx, f, order, base),
    // a rewrite is a run of one page: its knowledge is cached, so a
    // repair costs little
    rewrite: (name, asks) => {
      ctx.run = [name];
      return writePage(ctx, f, name, true, asks);
    },
    confirm: (sent, faults, refused) => director(ctx, f, order, faults,
      { name: 'page-review-confirm', refused })(sent),
    ...talkSeatsOf(ctx, order),
    save: (now, next) => {
      put(record, now);
      put(out, { pages: filed.map((p) => next.find((n) =>
        n.name === p.name) ?? p) });
    } });
  // `of`, the pages as reviewed, is filed only once every page has gone
  put(record, { ...got.record, of });
  put(path.join(jobDir(ctx.jobsRoot, ctx.jobNumber),
    'page-review.faults.json'), got.baseline);
  for (const [name, why] of Object.entries(got.record.refused)) {
    console.log(`NOT REWRITTEN ${name}, the page stands: ${why}`);
  }
  return got.record.scores;
}
