// The sector comparison as a step of the order (LEDGER 5af): after the
// build match and before anyone approves, the finished site is shot and
// judged blind beside the sector's references. A site weaker than all of
// them goes back: the builder's reasons to a repair, every other seat's
// filed on the order, where the door tells that seat on its next call.
// The judging holds stand as they are (4oj, 4ua). `deps`: { ask, shoot,
// frames, jobsRoot, loop, model }.
import { settleBuild } from './build-refusal.mjs';
import { named } from './build-said.mjs';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { buildUnread } from './build-needs.mjs';
import { comparesSince, endCompare, giveUpCompare, takeCompare }
  from './compare-held.mjs';
import { rowGone } from './held-file.mjs';
import { askJudge } from './silent-judge.mjs';
import { unsettled } from './talk-state.mjs';
import { repair } from './build-match-step.mjs';
import {
  closeRound, endRound, keepRefused, releasedRound, roundBuild, roundOf,
  roundOpen, rowFiled, spentRound, takeRelease, unchanged
} from './build-release.mjs';
import { noteTry, repairsSince } from './build-tries.mjs';
import { ruledOn } from './build-ruled.mjs';
import { buildAsked, buildRuled, buildTalks, latestMaker, owedRuling,
  owedTalk, ranked, ruledRows, ruledYes, withRuling }
  from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { ownerJudges } from './judge-by.mjs';
import { unlisted } from './judged-runs.mjs';
import { currentScope, judgingHeld } from './judging-hold.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { heldWhy } from './picture-judge.mjs';
import { seatModel } from './floor-run.mjs';
import { barFor } from './sector-bar.mjs';
import { builtDepthProblems } from './sector-bar-depth.mjs';
import { pageHeld } from './page-review-talk.mjs';
import { pageReviewDue, pageReviewStep } from './page-review.mjs';
import { contactDue, contactStep, linesOf } from './contact-check.mjs';
import { barDue, blindSet, combineDuels, compareTask, enough,
  readRanking, verdictOf }
  from './sector-bar-compare.mjs';
import { walkSite } from './sector-bar-record.mjs';
import { referenceSheets } from './sector-bar-sheets.mjs';
import { withUsage } from './usage.mjs';

export const BAR = 'bar-compare';
const BUILD_SEATS = ['web-developer'];
export const BAR_REPAIRS = 2;
const COMPARES = 3;
const list = (v) => (Array.isArray(v) ? v : []);
const wait = (why) => ({ ok: false, code: 'not-connected',
  message: `${BAR}: ${why}` });
const failed = (why) => ({ ok: false, code: 'failed', told: true,
  message: `${BAR}: ${why}` });

/** Why nothing is asked now, or null. */
function blocked(order, deps) {
  if (ownerJudges(order)) {
    return 'the owner judges the look himself (4xe): compare and answer '
      + 'with `bar-compare <order> --version n --by <owner> --verdict '
      + 'passes|weaker`';
  }
  const held = heldWhy(judgingHeld(), deps?.loop ?? loopConfig(),
    unlisted(order.orderId, currentScope()));
  if (held) return `waits for our comparison with the references: ${held}`;
  return deps?.ask ? null : 'no senior seat is connected';
}

/** The site and the references, ready to be shown blind. */
async function shown(order, file, deps) {
  const bar = barFor(order);
  const rec = buildRecordOf(order);
  const refs = (deps.frames ?? referenceSheets)(bar.row.id, bar.studies);
  const lack = enough(refs);
  if (lack) return { lack };
  const dir = buildOf(order, file);
  const ours = await (deps.walk ?? walkSite)(path.resolve(
    path.dirname(file), dir.dir));
  const duels = refs.map((r) => ({ name: r.name, set: blindSet(ours, [r],
    `${order.orderId}|${rec.stamp}|${r.name}`) }));
  return { bar, rec, dir, ours, duels };
}

/** One question of the senior seat, metered under the job. */
function asker({ file, jobNumber, deps }) {
  const order = readOrder(file);
  return (q) => withUsage({ job: jobNumber, step: BAR,
    role: 'creative-director', service: 'website', root: deps.jobsRoot,
    spend: order.spend }, () => deps.ask({ model: deps.model
    ?? seatModel(), ...q }));
}

/** Our site beside one reference, blind, in a call of its own. */
async function duel(ask, { name, set }) {
  const ranked = await ask({ channel: 'build-compare',
    step: 'rank', task: compareTask(set),
    files: set.files });
  const { order, why } = readRanking(ranked.text, set.labels);
  const won = order[1] === set.ourLabel;
  return { name, won, why: won ? [] : why[set.ourLabel],
    by: ranked.model };
}

/** The entry of one comparison: a blind ranking against each
 * reference. */
async function compare(ctx, got) {
  const ask = asker(ctx);
  const duels = [];
  for (const d of got.duels) duels.push(await duel(ask, d));
  return { version: got.rec.rec.version ?? got.rec.n,
    record: got.rec.stamp, build: { sha256: got.dir.sha256 },
    row: got.bar.row.id, frames: got.duels[0].set.counts,
    ...verdictOf(combineDuels(duels), 'ours'), by: duels[0].by,
    at: uae(Date.now()) };
}

/** Files the comparison; a weak one files each seat's reasons too. */
export function fileCompare(order, entry) {
  return { ...order, barCompare: [...list(order.barCompare), entry],
    barReturns: entry.weaker ? entry.returns : [] };
}

const reasons = (entry) => entry.returns.map((r) =>
  `${r.seat}: ${r.why}`).join(' | ');

const KEY = 'barTries';
const note = (file, kind) => noteTry(file, KEY, kind);

/** The talk brought up to the latest comparison on file. */
const heard = async (ctx) => {
  await buildTalks(ctx, 'bar-compare',
    ranked(list(readOrder(ctx.file).barCompare).at(-1)));
  keepRefused(ctx, BAR);
};
/** A released round is talked of by its ruler alone until it passes. */
const unlessRound = (ctx) => (releasedRound(ctx, BAR) || spent(ctx) ? null
  : heard(ctx));

const spent = (ctx) => spentRound(ctx, BAR);
const repairsLeft = (ctx) => !spent(ctx)
  && repairsSince(ctx.file, KEY, BAR_REPAIRS);
/** True where the builder is owed a build on a ruling. Past the repairs
 * only a confirmed one opens. */
const owed = (ctx) => !spent(ctx) && owedRuling(readOrder(ctx.file), BAR)
  && (repairsLeft(ctx) || ruledYes(readOrder(ctx.file), BAR));
/** The open talks are ruled; a build still to follow is said so. `mine`:
 * the builder is faulted. */
const ruled = (ctx, why, mine = true, last = false) => (ctx.maker && mine
  && !last && !spent(ctx)
  ? buildRuled(ctx, 'bar-compare', `The builder has not repaired it: ${why}. `
    + 'One more build follows your ruling.', true, () => repairsLeft(ctx)
      || ruledYes(readOrder(ctx.file), BAR))
  : buildRuled(ctx, 'bar-compare', `No further build will be made: ${why}.`));
/** True where the manager ruled that this compared build goes on. */
const passed = (ctx, entry) => ruledOn(readOrder(ctx.file), 'bar-compare',
  entry.record);

/** The round is over and the site still falls short: held, one row on the
 * builder's talk. Nothing is asked or bought again. */
function heldOut(ctx, why) {
  const talk = latestMaker(readOrder(ctx.file), BAR);
  endRound(ctx, BAR, { matter: talk?.id, seat: talk?.to,
    why: `${BAR} is held: ${named(ctx.file, why)}` });
  pageHeld(ctx.file, ctx.jobNumber);
  return failed(`${why}; it goes back to the seats named`);
}

/** The ruled builds are all made: open talks are ruled, then it ends. */
async function roundOver(ctx, why) {
  await ruled(ctx, 'the ruling has had its builds', true, true);
  return heldOut(ctx, why);
}

/** A build on the manager's ruling and the builder's reasons `told`. */
async function inRound(ctx, told, why) {
  // the ruled build answers the hold: its row goes as the first is bought
  const talk = owedTalk(readOrder(ctx.file), BAR);
  if (talk && !roundOf(ctx, BAR)?.built) rowGone(ctx.file, talk.id);
  const { again, over, wait } = await roundBuild(ctx, BAR, why,
    (words, refused) => {
      note(ctx.file, 'repair');
      return repair(ctx, withRuling(told, words), refused);
    });
  if (wait) return { ok: false, code: 'failed', message: `${BAR}: ${wait}` };
  if (again?.ok) {
    return { ok: true, rebuilt: true,
      ...(again.doc ? { doc: again.doc } : {}) };
  }
  const ended = over ? await roundOver(ctx, why) : null;
  return again ?? ended;
}

/** The builder's reasons mend the build; { out } ends the step. */
/** A finding sent back to its maker that leaves the step failed is one
 * nobody mended: its matter goes up, not to the maker (triage.ts). */
const unmended = (r) => (r.ok || r.code !== 'failed' ? r
  : { ...r, unmended: true });

const sendBack = async (ctx, entry) => unmended(await sentBack(ctx, entry));

async function sentBack(ctx, entry) {
  const mine = entry.returns.filter((r) => BUILD_SEATS.includes(r.seat));
  const why = entry.why ?? 'the site is below the middle of its '
    + `references or fails a point (${reasons(entry)})`;
  // no build before the yes
  try { await buildAsked(ctx, BAR); } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return failed(e.message);
  }
  takeRelease(ctx, BAR, KEY);
  // nothing is left to buy: a site that falls short is held as it stands
  if (spent(ctx)) {
    if (passed(ctx, entry)) return { ok: true };
    // after a finished talk this is a new matter, with its own
    const talk = latestMaker(readOrder(ctx.file), BAR);
    if (!talk || !unsettled(talk)) {
      await heard(ctx);
      await ruled(ctx, 'no build is left', true, true);
    } else ruledRows(ctx, BAR);
    return heldOut(ctx, why);
  }
  const onRuling = () => ctx.maker && mine.length
    && (roundOpen(ctx, BAR) || owed(ctx)) && !passed(ctx, entry);
  const built = () => inRound(ctx, mine.map((r) => r.why).join('; '), why);
  if (onRuling()) return built();
  if (!ctx.maker || mine.length === 0 || !repairsLeft(ctx)) {
    await ruled(ctx, 'no repair is left for the builder', mine.length > 0);
    keepRefused(ctx, BAR);
    // the ruled build is owed though the repairs are spent
    if (onRuling()) return built();
    pageHeld(ctx.file, ctx.jobNumber);
    if (passed(ctx, entry)) return { ok: true };
    return failed(`${why}; it goes back to the seats named`);
  }
  note(ctx.file, 'repair');
  const again = await repair(ctx, mine.map((r) => r.why).join('; '),
    entry.refused);
  if (!again.ok) {
    if (again.code !== 'not-connected') {
      await ruled(ctx, named(ctx.file, 'the repair was refused'));
      if (!repairsLeft(ctx)) pageHeld(ctx.file, ctx.jobNumber);
      if (passed(ctx, entry)) return { ok: true };
    }
    return again;
  }
  await unlessRound(ctx);
  return { ok: true, rebuilt: true,
    ...(again.doc ? { doc: again.doc } : {}) };
}

/** Past the comparison, in a run of its own, the reviewer judges the
 * page and files the verdict approval needs; what falls short goes to
 * the builder. */
export async function reviewed(ctx) {
  const why = blocked(readOrder(ctx.file), ctx.deps);
  if (!pageReviewDue(readOrder(ctx.file))) {
    return { ok: true, note: `${BAR}: not due` };
  }
  if (why) return wait(why);
  const done = await pageReviewStep(ctx);
  if (done.ok || !done.returns) return done;
  return sendBack(ctx, { why: `the reviewer refused the page: ${
    done.returns.join(' | ')}`, returns: done.returns.map((r) => ({
    seat: BUILD_SEATS[0], why: r })),
  // a repair on a manager's ruling is shown the page as it was built
  ...(done.ruled && { refused: builtDir(ctx.file) }) });
}

/** Why the contact check may not ask now, or null. */
function contactBlocked(order, deps) {
  const held = heldWhy(judgingHeld(), deps?.loop ?? loopConfig(),
    unlisted(order.orderId, currentScope()));
  if (held) return `waits for the contact check: ${held}`;
  return deps?.ask ? null : 'no senior seat is connected';
}

/** The contact check of this build; faults go back to the writer of the
 * words, then to the builder, who builds with them. */
async function contacted(ctx) {
  const order = readOrder(ctx.file);
  if (!contactDue(order)) return { ok: true };
  const why = contactBlocked(order, ctx.deps ?? {});
  if (why) return wait(why);
  const done = await contactStep(ctx);
  if (done.ok || !done.findings) return done;
  const words = done.findings.filter((f) => f.owner === 'copywriter');
  if (words.length) {
    if (!ctx.copy) return failed('the copy goes back to its writer');
    const revised = await ctx.copy(linesOf(words));
    if (!revised.ok) return unmended(revised);
  }
  const returns = linesOf(done.findings).map((why) => ({
    seat: BUILD_SEATS[0], why }));
  // a repair on a manager's ruling is shown the pages as they were built
  const ruled = done.findings.some((f) => f.ruling);
  return sendBack(ctx, { why: `a page does not lead to contact or buy: ${
    returns.map((r) => r.why).join(' | ')}`, returns,
  ...(ruled && { refused: builtDir(ctx.file) }) });
}

const builtDir = (file) => path.resolve(path.dirname(file),
  buildOf(readOrder(file), file).dir);

/** `ctx`: { file, flow, jobNumber, deps, maker, copy }. */
export async function barCompareStep(ctx) {
  try {
    const out = await stepped(ctx);
    // passed or built anew: a row of a comparison given up is over
    if (out.ok) endCompare(ctx, BAR);
    return out;
  } finally {
    // the last judging of a build: its old refusal may now be answered
    settleBuild(ctx.file, ctx.jobNumber);
    rowFiled(ctx, BAR);
  }
}

/** Why the references a due comparison needs cannot be shown. */
function refsLost(order, file, deps) {
  const bar = barDue(order, file) && barFor(order);
  if (!bar?.ok) return [];
  const why = enough((deps.frames ?? referenceSheets)(bar.row.id,
    bar.studies));
  return why ? [why] : [];
}

/** Every try failed: held on one row, the Account Manager told. */
function uncompared(ctx, stamp) {
  const why = `the build could not be compared in ${COMPARES} tries`;
  giveUpCompare(ctx, { kind: BAR, stamp, why });
  return failed(why);
}

async function stepped(ctx) {
  const { file, deps = {} } = ctx;
  const order = readOrder(file);
  // checked first: a flat build is never worth a comparison
  const flat = builtDepthProblems(order, file);
  // all of these can end in a paid build or call: what it needs is read
  if (ctx.maker && (flat.length || contactDue(order)
    || barDue(order, file))) {
    const lost = buildUnread(file, ctx.jobNumber, refsLost(order, file,
      deps));
    if (lost.length) return wait(lost.join('; '));
  }
  if (flat.length) {
    return sendBack(ctx, { why: flat.join('; '), returns: [
      { seat: BUILD_SEATS[0], why: flat.join('; ') }] });
  }
  const contact = await contacted(ctx);
  if (!contact.ok || contact.rebuilt) return contact;
  if (!barDue(order, file)) {
    closeRound(ctx, BAR);
    await heard(ctx);
    return reviewed(ctx);
  }
  const bar = barFor(order);
  if (!bar.ok) return wait(bar.why);
  const why = blocked(order, deps);
  if (why) return wait(why);
  const stamp = buildRecordOf(order).stamp;
  const sha = buildOf(order, file).sha256;
  const have = list(order.barCompare).findLast((e) => e.record === stamp
    && e.build?.sha256 === sha);
  if (have) {
    await unlessRound(ctx);
    return sendBack(ctx, have);
  }
  takeCompare(ctx, { kind: BAR, key: KEY, stamp });
  const spentTries = () => comparesSince(readOrder(file), KEY, stamp)
    >= COMPARES;
  if (spentTries()) return uncompared(ctx, stamp);
  const got = await shown(order, file, deps);
  if (got.lack) return wait(got.lack);
  let asked;
  try {
    asked = await askJudge({ file, job: ctx.jobNumber,
      matter: `${BAR}:silent:${stamp}`, seat: 'creative-director',
      what: BAR }, () => compare(ctx, got));
  } catch (e) {
    // an answer that cannot be used is a try; a held door asked nothing
    if (e.held || e.account) throw e;
    note(file, 'compare');
    if (spentTries()) return uncompared(ctx, stamp);
    throw e;
  }
  if (asked.silent) return failed(asked.silent);
  const entry = asked.got;
  writeOrder(file, fileCompare(readOrder(file), entry));
  // compared at last: a row that said it could not be is over
  endCompare(ctx, BAR);
  if (entry.weaker) {
    await unlessRound(ctx);
    return sendBack(ctx, entry);
  }
  if (unchanged(ctx, BAR)) return roundOver(ctx, 'nothing seen changed');
  closeRound(ctx, BAR);
  await heard(ctx);
  // the reviewer's look is the next run of this step
  return { ok: true };
}
