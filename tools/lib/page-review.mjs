// The reviewer before approval (LEDGER 4mg, 4nt, 4lc): a seat that did
// not build judges the running site as walked, on a laptop and a phone,
// beside the sector's references bar-compare shows (5af), and the
// creative director's rubric (4oh). It files the verdict itself; nobody
// types one. On our own site the owner's own "passes" answers instead.
// A refused page is a talk with the builder, confirmed only by a later
// review of a later build (page-review-talk).
import fs from 'node:fs';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { ownerJudges } from './judge-by.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { seatModel } from './floor-run.mjs';
import { barData, barFor } from './sector-bar.mjs';
import { blindSet } from './sector-bar-compare.mjs';
import { walkSite } from './sector-bar-record.mjs';
import { referenceSheets } from './sector-bar-sheets.mjs';
import { pageWords } from './page-review-words.mjs';
import { endMet, holdMet, waitingMet } from './page-met-wait.mjs';
import { pagesSeen } from './page-pages-seen.mjs';
import { nothingShows } from './page-review-code.mjs';
import { buildMark, CannotSay, pageCannot, pageMet, pageOwed, pageRuleFirst,
  pageRefusal, pageTalk, pageTalkProblems, seenAgain, pageUnended, ruledBuild,
  waitingReview }
  from './page-review-talk.mjs';
import { withUsage } from './usage.mjs';
import { askJudge } from './silent-judge.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const LEAST = 3;

/** True while the newest build of a client's order has no passing review
 * of the version the client would approve, or a page talk is open. */
export function pageReviewDue(order) {
  if (pageTalkProblems(order).length > 0) return true;
  const build = buildRecordOf(order);
  if (!build || ownerJudges(order)) return false;
  return !list(order.pageReviews).some((r) => r.record === build.stamp
    && r.outcome === 'pass');
}

const otherRows = (id) => barData().sectors.filter((r) => r.id !== id)
  .map((r) => barFor({ sector: r.id }));

/** The sector's own references with pictures, then other sectors' until
 * there are three; the named ones with none. */
export function pageReferences(bar, deps = {}) {
  const sheets = deps.frames ?? referenceSheets;
  const got = [];
  const missing = [];
  const add = ({ row, studies }) => {
    const found = sheets(row.id, studies);
    got.push(...found.filter((r) => !got.some((g) => g.name === r.name)));
    missing.push(...studies.filter((s) => s.store && !found.some(
      (r) => r.name === s.store)).map((s) => s.store));
  };
  add(bar);
  for (const next of (deps.others ?? otherRows)(bar.row.id)) {
    if (got.length >= LEAST) break;
    add(next);
  }
  return { got, missing: missing.filter((n) => !got.some((g) =>
    g.name === n)) };
}

const metered = ({ file, jobNumber, deps }) => (q,
  role = 'creative-director') => withUsage({
  job: jobNumber, step: 'page-review', role,
  service: 'website', root: deps.jobsRoot,
  spend: readOrder(file).spend }, () => deps.ask({
  model: deps.model ?? seatModel(), ...q }));

/** The verdict of the newest build: the scores, then the rubric. */
async function judge(ctx, got, ask) {
  const v = await import('./page-review-verdict.mjs');
  const cd = await import('./cd-judge.mjs');
  const { file, deps } = ctx;
  const order = readOrder(file);
  const rec = buildRecordOf(order);
  const dir = path.resolve(path.dirname(file), buildOf(order, file).dir);
  const ours = await (deps.walk ?? walkSite)(dir);
  const set = blindSet(ours, got.got, `${order.orderId}|${rec.stamp}|page`);
  const names = got.got.map((r) => r.name);
  const arabic = fs.existsSync(path.join(dir, 'ar'));
  const said = await ask({ channel: 'page-review',
    step: 'score', files: set.files,
    task: v.scoreTask(set.labels, arabic) });
  const words = (deps.words ?? pageWords)(dir, order);
  const rubric = await cd.judgeCd({ kind: 'page', lang: 'en',
    judge: said.model, piece: words.piece, brief: words.brief,
    files: set.files, ask: (task, files) => ask({ channel: 'page-review',
      step: 'rubric', task,
      files }) });
  return v.pageVerdict({ scores: v.readScores(said.text, set.labels, arabic),
    ourLabel: set.ourLabel, arabic, cd: rubric, judge: said.model,
    refs: names.map((name, i) => ({ name, label: set.labelOf[i] })),
    missing: got.missing, client: order.client ?? 'client',
    subject: ctx.jobNumber, version: `v${rec.rec.version ?? rec.n}`,
    costUsd: (said.costUsd ?? 0) + rubric.costUsd, at: new Date()
      .toISOString() });
}

/** Keeps the verdict on the order and files it on the job. */
async function keep(ctx, verdict, seen) {
  const { file, deps } = ctx;
  const order = readOrder(file);
  writeOrder(file, { ...order,
    visualFloor: [...list(order.visualFloor), verdict],
    pageReviews: [...list(order.pageReviews), seen] });
  const given = path.join(path.dirname(file), 'page-review.json');
  fs.writeFileSync(given, JSON.stringify(verdict));
  await (deps.fileVerdict ?? (async (...a) => (await import(
    './delivery-dispatch.mjs')).deliveryCommand(...a)))(
    'file-visual-floor', file, given, {});
}

/** What the order keeps of one review: its outcome and the reviewer's
 * own words. */
function seenOf(order, verdict) {
  // a hard fail says why; else the director's own note on the art
  const hard = verdict.cd.math?.hardFails ?? [];
  const why = [...verdict.notes.slice(1), ...(verdict.cd.pass ? []
    : [`creative director: ${hard.join('; ') || verdict.cd.notes.art}`])];
  const returns = why.length ? why : ['below the references'];
  return { record: buildRecordOf(order).stamp, outcome: verdict.outcome,
    at: uae(Date.now()), returns, words: verdict.outcome === 'pass'
      ? verdict.cd.notes.art : returns.join(' | ') };
}

const seatOf = (ctx) => {
  const ask = metered(ctx);
  return (role, q) => ask(q, role);
};

const tooFew = (n) => ({ ok: false, code: 'not-connected', message: 'page '
  + `review: the pictures of ${n} reference(s) are on file, `
  + `at least ${LEAST} are needed (MF_BAR_FRAMES; tools/bar-sheets.mjs)` });

/** A new review of the build, kept; else why it waits. A build judged
 * already, its repair question unanswered, is not judged again. */
async function review(ctx, order) {
  const { stamp } = buildRecordOf(order);
  const had = waitingMet(order, stamp);
  if (had?.held) return { wait: had.held };
  let verdict = had?.verdict;
  if (!verdict) {
    const got = pageReferences(barFor(order), ctx.deps);
    if (got.got.length < LEAST) return { wait: tooFew(got.got.length) };
    // a silent reviewer is no try: the clock asks again (silent-judge)
    const asked = await askJudge({ file: ctx.file, job: ctx.jobNumber,
      matter: `page-review:silent:${stamp}`, seat: 'creative-director',
      what: 'page review' }, () => judge(ctx, got, metered(ctx)));
    if (asked.silent) {
      return { wait: { ok: false, code: 'not-connected',
        message: `page review: held: ${asked.silent}` } };
    }
    verdict = asked.got;
  }
  // a ruling owed is met only when the reviewer says so of this build;
  // with none owed, the reviewer is shown every page
  const passed = verdict.outcome === 'pass';
  const ruled = passed ? await pageMet(ctx, seatOf(ctx)) : null;
  const look = ruled ?? (passed ? await pagesSeen(ctx, seatOf(ctx)) : null);
  if (look?.silent) {
    const matter = look.talk ?? `page-review:${ctx.jobNumber}:pages`;
    return { wait: holdMet(ctx, matter, stamp, verdict, had) };
  }
  endMet(ctx);
  if (look && !look.met) {
    verdict = { ...verdict, outcome: 'fail', notes: [...verdict.notes,
      `${ruled ? 'ruling not met' : 'a page fails'}: ${
        look.words || 'the reviewer did not say'}`] };
  }
  const seen = { ...seenOf(order, verdict),
    ...(ruled?.met ? { met: true, words: ruled.words } : {}) };
  await keep(ctx, verdict, seen);
  return { seen };
}

/** { ok: true } when the page passed or none is due; { ok: false,
 * returns } with the reasons for the builder; else why it waits. */
export async function pageReviewStep(given) {
  const ctx = { ...given, looks: new Map() };
  try {
    const refused = await pageRefusal(ctx);
    if (refused) {
      return { ok: false, code: 'not-connected',
        message: `page review: held: ${refused}` };
    }
    const order = readOrder(ctx.file);
    if (!pageReviewDue(order)) return { ok: true };
    return await reviewed(ctx, order);
  } catch (e) {
    if (e instanceof CannotSay) return pageCannot(ctx, e.message);
    throw e;
  }
}

async function reviewed(ctx, order) {
  // no seat is paid to judge a build nobody can read
  const mark = buildRecordOf(order) && await buildMark(ctx, order);
  if (mark) seenAgain(ctx);
  const seat = seatOf(ctx);
  await pageRuleFirst(ctx, seat);
  const { stamp } = buildRecordOf(order);
  let seen = waitingReview(order, stamp) ?? (ruledBuild(readOrder(ctx.file),
    mark) && list(order.pageReviews).findLast((r) => r.record === stamp));
  if (!seen) {
    const same = await nothingShows(ctx, order);
    if (same) return same;
    const made = await review(ctx, order);
    if (made.wait) return made.wait;
    seen = made.seen;
  }
  const ruling = await pageTalk(ctx, seen, seat);
  const held = await pageUnended(ctx, seat);
  if (held) {
    return { ok: false, code: 'not-connected',
      message: `page review: held: ${held}` };
  }
  // never ok over a ruling to refuse that is not yet met
  if (seen.outcome === 'pass' && !pageOwed(readOrder(ctx.file))) {
    return { ok: true };
  }
  return { ok: false, ...(ruling && { ruled: true }),
    returns: [...(ruling ? [`ruling: ${ruling}`] : []),
      ...list(seen.returns)] };
}
