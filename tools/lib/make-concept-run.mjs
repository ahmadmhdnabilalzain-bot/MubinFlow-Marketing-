// `make <order> website-concept` (LEDGER 4lc, 4ld, 4lk): the creative
// director's team writes the document around the council's five; the
// five are blind-judged against the owner's five first, then the creative
// director reviews the document; the document is filed for the creative
// director's sign-off (our own site, LEDGER 4qp). A gate fault gets one
// revision and a
// review's changes two (4mq, am-17, am-18), then refused. No picture.
import { askAgain } from './ask-again.mjs';
import {
  FRESH_SYSTEM, freshAnswers, freshFaults, freshTask,
} from './fresh-eyes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { documentMark, trailOf } from './approval-gate.mjs';
import { printOf } from './ask-print.mjs';
import { buildSystem, FORMAT_NOTE, reviewFile } from '../media-review.mjs';
import { claudeAsk } from './claude-ask.mjs';
import {
  benchRecord, benchTask, blindSet, MODEL, parseScores,
} from './concept-bench.mjs';
import { ourFive, theirFive } from '../concept-bench.mjs';
import { conceptFingerprint } from './step-loop.mjs';
import { withUsage } from './usage.mjs';
import { ownerJudges } from './judge-by.mjs';
import {
  conceptGateFaults, onlyJudgeLeft, registerConceptGates,
} from './concept-gates.mjs';
import { elementNote } from './concept-elements.mjs';
import { distinctProblems } from './concept-distinct.mjs';
import { judgeSet } from './concept-distinct-judge.mjs';
import { fileRuledOut, hearConcept, heldBefore, liftRuled }
  from './concept-talk.mjs';
import { talksAt } from './talk-seats.mjs';
import { earlierOf, moreSetDocProblems } from './concept-more.mjs';
import { makeTodo } from './make-text.mjs';
import { orderContext } from './order-context.mjs';
import { passedReview, scoreOf, verdictOf } from './make-rules.mjs';
import {
  brandHeader, CONCEPT_TODO, conceptsOf, makerShared, ownTokens, reviewContext,
  reviewOf, reviewTask,
  SIGNER } from './make-concept.mjs';
import { cardPickOf } from './card-pick.mjs';
import { cardConcept, pickedCard, sealCardLines }
  from './concept-expand.mjs';
import { keepReviews, reviewBlock, reviewsOf, spendLift }
  from './expand-hold.mjs';
import { refiled, sealedVersion } from './seal-version.mjs';
import { currentOf, ruledShared, runOne } from './visual-flow-make.mjs';
import { logRuns, supersede } from './visual-flow-filing.mjs';
import { recordProblems } from './visual-flow-records.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import {
  dirOf, docOf, json, markOf, refuse, rel, uae,
} from './make-util.mjs';
import {
  changedPaths, pointerOf, reviewPath, reviewShared,
} from './make-concept-reviews.mjs';
import { paidReview } from './concept-review-kept.mjs';
import { applyDirections, directionsBlock, independentCheck }
  from './concept-wire-ctx.mjs';
import { barRecordOf, wired } from './concept-wire-run.mjs';
import { withNo } from './sector-bar-concept.mjs';
import { sharedOf } from './make-text.mjs';
import { writeAtomic } from './atomic-write.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = [
  'judge:page-layout',
  'judge:headline-hook',
  'judge:colour-type',
];

const ART = 'website-concept';
const OWNERS = 'docs/references/owner-concepts/gemini-five.md';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** One metered question to a judging seat's model. Each one
 * judges work, so its notes are review text, never client copy (step
 * review: usage.mjs reviewFaults). */
async function ask(deps, step, job, task, system,
  role = 'creative-director') {
  const call = deps.ask ?? claudeAsk;
  return withUsage({ actions: ACTIONS,
    job, step, role,
    service: 'website', root: deps.jobsRoot }, () => call({
    channel: 'concept-judge', model: MODEL, system, task,
    step: 'review' }));
}

/** The question, asked once more when its answer broke a rule it
 * carried; `verdict`: what the retry may not change (ask-again). */
const askJudge = (deps, step, job, task, system, verdict, role) => askAgain(
  (t) => ask(deps, step, job, t, system, role), task, verdict);

/** The blind bench of the five against the owner's five, filed; the
 * record, or why the five are beaten. */
async function bench(job, five, deps, file, order) {
  const fp = conceptFingerprint(five);
  // a bench already paid for on these five is not paid for again
  if (fs.existsSync(file)) {
    const had = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (had.fingerprint === fp) return had;
  }
  const theirs = theirFive(fs.readFileSync(path.join(root, OWNERS), 'utf8'));
  const { items, mapping } = blindSet(ourFive({ body: {
    landingConcepts: five } }), theirs);
  const { text: system } = buildSystem('creative-director');
  const task = benchTask(items, orderContext(order));
  const scoresOf = (t) => parseScores(t, Object.keys(mapping));
  const r = await askJudge(deps, 'concept-bench', job, task, system,
    (t) => JSON.stringify(scoresOf(t)));
  const rec = benchRecord({ mapping, scores: scoresOf(r.text),
    costUsd: r.costUsd, model: r.model ?? MODEL });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, json({ ...rec, fingerprint: fp }));
  return rec;
}

const COUNCIL_FIELDS = /differs from the council's|corrections/;
/** Restated in the one gate revision: the revising maker otherwise gets
 * the reasons but not the rule the first brief gave. */
export const COUNCIL_RULE = 'Rule restated: every field of a concept '
  + 'that differs from the council pick (lookAndFeel, heroTreatment, '
  + 'productAndWork, motion, type, layout and the rest) must be listed '
  + 'in that concept\'s `corrections` as {field, was, now, rule}, or be '
  + 'left exactly as the council wrote it. Fix only what the reasons name; '
  + 'do not rewrite other fields.';

/** The blind pairwise distinctness judge (LEDGER 4rf), a metered Sonnet
 * seat, on the five as the document holds them; filed with their
 * fingerprint, and not paid for again on the same five. Run only once
 * their fields already say they differ. */
async function distinctJudge(job, order, body, deps, file) {
  const five = (body.landingConcepts ?? []).filter((c) =>
    c.status === 'approved');
  if (distinctProblems(five, earlierOf(body)).length > 0
    || moreSetDocProblems(order, body).length > 0) return;
  const fp = conceptFingerprint(five);
  if (fs.existsSync(file)) {
    if (JSON.parse(fs.readFileSync(file, 'utf8')).fingerprint === fp) return;
  }
  const call = deps.ask ?? claudeAsk;
  const rec = await judgeSet(five, (q) => withUsage({ actions: ACTIONS,
    job,
    step: 'concept-distinct', role: 'marketing-strategist',
    service: 'website', root: deps.jobsRoot }, () => call({ ...q,
    step: 'review' })));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, json({ ...rec, fingerprint: fp }));
}

/** The fresh-eyes reader (4xt): a model that has not seen the brief
 * reads each concept's first screen and must name the client's sector and
 * offer. Only on an order that records what to expect; faults [] else. */
async function freshEyes(order, job, body, deps) {
  if (!order.freshEyes) return [];
  const five = (body.landingConcepts ?? []).filter((x) =>
    x.status === 'approved');
  const faultsOf = (t) => freshFaults(freshAnswers(t), five,
    order.freshEyes);
  // the verdict is which concept fails on what, not the reader's words
  const r = await askJudge(deps, 'concept-fresh', job, freshTask(five),
    FRESH_SYSTEM, (t) => faultsOf(t).map((f) => f.replace(
      /: a reader who[\s\S]*?so the /, ': ')).join('|'));
  return faultsOf(r.text);
}

/** The managing director's review of the document, filed under its own
 * name; its text and verdict, what it cost and where it is. `earlier`:
 * the texts of the reviews before it. */
async function review(order, job, doc, deps, file, earlier, c = {}) {
  const { text: system, sent } = buildSystem(SIGNER, {
    business: order.businessRead?.file });
  const r = await askJudge(deps, ART, job, reviewTask(doc.record.body,
    suiteRecordOf(order), brandHeader(order), FORMAT_NOTE,
    reviewContext(order, c.directions), earlier,
    c.before ? changedPaths(c.before, doc.record.body) : []), system,
  undefined, SIGNER);
  // a point the reviewer answers no is not approved, whatever the
  // verdict says or the maker claimed (5af)
  const said = withNo(r.text, r.barAnswers);
  fs.writeFileSync(file, reviewFile({ text: said, inputTokens:
    r.units?.tokensIn ?? 0, outputTokens: r.units?.tokensOut ?? 0,
  thoughtTokens: 0 }, r.model ?? MODEL, r.costUsd.toFixed(4), sent));
  const unscored = scoreOf(said) === null;
  const verdict = verdictOf(said) === 'approved' && !passedReview(said)
    ? 'changes-asked' : verdictOf(said);
  return { text: said, verdict, unscored, costUsd: r.costUsd, abs: file };
}

/** The starting step for the maker: who runs, on what, with which
 * words; `from`: the signed documents the concept is built from. */
async function startOf(w, order, base, kept, extra, bench0, version,
  distinct0, directions) {
  const from = [];
  for (const a of ['client-brief', 'assessment-website']) {
    const d = await docOf(w, a);
    if (d) from.push({ artifact: a, version: d.record.envelope.version });
  }
  const screens = [...new Set(kept.flatMap((c) => c.screenIds))].join(', ');
  const lean = sharedOf(order, undefined, false, true);
  const shared = makerShared(lean, order, kept, extra, bench0,
    screens || 'none named', distinct0,
    [directions, elementNote()].filter(Boolean).join('\n'));
  // the order's own words are never cut; what we add is printed apart
  const words = [lean, orderContext(order)];
  console.log(`SIZE concept maker: our task and gates ${
    ownTokens(shared, words)} tokens (capped); the order's words ${
    words.join('').length} characters (never cut)`);
  return { agent: 'creative-director', kind: 'start', version,
    builtFrom: from, extra: CONCEPT_TODO + makeTodo(ART).slice(1),
    shared };
}

/** A refusal's whole reasons, written in full to the run folder; the
 * short text that is printed names the file (4mq). */
function refusalOf(base, code, fix) {
  const file = path.join(base.runsDir, `${ART}-refusal.txt`);
  fs.mkdirSync(base.runsDir, { recursive: true });
  fs.writeFileSync(file, `${code}\n\n${fix.map((f, i) => `${i + 1}. ${f}`)
    .join('\n\n')}\n`);
  return `${code}: ${fix.join(' | ').slice(0, 900)} (every reason, in `
    + `full: ${rel(file)})`;
}

/** Card path: why the review of this version may not run, or null. */
const cardHeld = (order, base, deps, c, ahead = 0) => (cardPickOf(order)
  ? reviewBlock(order, base.runsDir, deps.loopCfg,
    c.doc.record.envelope.version + ahead) : null);

/** The independent seat's reading of this version, kept on file: a
 * resumed run neither skips it nor pays for it twice. */
async function seatRead(c, deps, body) {
  const file = path.join(c.dir,
    `${ART}-independent-${c.doc.record.envelope.version}.json`);
  const print = printOf(body);
  if (fs.existsSync(file)) {
    const was = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!was.print || was.print === print) return { ...was, costUsd: 0 };
  }
  const s = await independentCheck(deps, c.ctx, (body.landingConcepts
    ?? []).filter((x) => x.status === 'approved'), c.seat);
  fs.mkdirSync(c.dir, { recursive: true });
  fs.writeFileSync(file, json({ ...s, print }));
  return s;
}

/** The seat's words go into the review the maker is given. */
function addToReview(review, words) {
  if (review.text.includes(words)) return;
  review.text += `\n\n${words}`;
  const had = fs.readFileSync(review.abs, 'utf8');
  const at = had.indexOf('\n---\n\nFiles sent');
  fs.writeFileSync(review.abs, at < 0 ? `${had}\n\n${words}\n`
    : `${had.slice(0, at)}\n\n${words}${had.slice(at)}`);
}

/** The director has approved; the independent seat, where there is
 * one, reads the same version. */
async function bySeat(c, deps, body) {
  if (!c.seat) return { approved: true };
  const s = await seatRead(c, deps, body);
  const review = c.reviews.at(-1);
  review.costUsd += s.costUsd;
  if (s.ok) return { approved: true, independent: s };
  const words = `The independent seat asks for changes: ${s.text}`;
  addToReview(review, words);
  return { kind: 'review', directorOk: true, independent: s,
    fix: [pointerOf(c.reviews.length)], whole: [words] };
}

/** The gates on the stored document, then (if they stand) the creative
 * director's review: approved, or the kind of fault, the words to send
 * back and every reason in full. The review reaches the maker whole,
 * through the shared material (am-17). */
async function judge(w, order, base, deps, c) {
  const body = c.doc.record.body;
  let bad = conceptGateFaults(w.m, order, body, c.kept);
  // the judge is paid for only once every other gate stands
  if (!ownerJudges(order) && onlyJudgeLeft(bad)) {
    await distinctJudge(base.job, order, body, deps, c.distinctAbs);
    bad = conceptGateFaults(w.m, order, body, c.kept);
  }
  bad = liftRuled(c, bad);
  if (bad.length > 0) {
    const fix = [...bad, ...(bad.some((f) => COUNCIL_FIELDS.test(f))
      ? [COUNCIL_RULE] : [])];
    return { kind: 'gate', fix, whole: fix };
  }
  // this very document was approved and paid for by a stopped run
  if (c.approved === c.doc.record.envelope.version) {
    return bySeat(c, deps, body);
  }
  const eyes = await freshEyes(order, base.job, body, deps);
  if (eyes.length > 0) return { kind: 'gate', fix: eyes, whole: eyes };
  const paid = paidReview(c.dir, ART, c.doc.record, [suiteRecordOf(order),
    brandHeader(order), reviewContext(order, c.directions)]);
  const held = deps.ask || paid.had ? null : cardHeld(order, base, deps, c);
  if (held) return { kind: 'held', fix: [held], whole: [held] };
  // a review already on file is never written over
  let n = c.reviews.length + 1;
  while (fs.existsSync(reviewPath(c.dir, ART, n))) n += 1;
  const r = paid.had ?? await review(order, base.job, c.doc, deps,
    reviewPath(c.dir, ART, n), c.reviews.map((x) => x.text), c);
  if (paid.had) n = c.reviews.length + 1;
  else paid.keep(r);
  c.reviews.push({ ...r });
  c.before = body;
  // the card path: the owner's lift covers this review and no other
  const version = c.doc.record.envelope.version;
  const files = c.reviews.map((x) => rel(x.abs));
  if (cardPickOf(order) && !paid.had) {
    spendLift(order, base.runsDir, version, deps.loopCfg, files);
  }
  // no score is no verdict: it is asked again, never taken up
  if (!r.unscored && !paid.had) keepReviews(base.runsDir, version, files,
    printOf(body));
  if (r.verdict === 'approved') return bySeat(c, deps, body);
  // a missing number is the reviewer's fault: no maker is paid for it
  if (r.unscored) return { kind: 'unscored' };
  return { kind: 'review', fix: [pointerOf(n)], whole: [
    `The managing director's review ${n} asks for changes: ${r.text}`] };
}

/** How many revisions each kind of fault gets (4mq, am-18): a gate fault
 * one, a review's changes two. */
const REVISIONS = { gate: 3, review: 2 };

/** The maker's next run: the points to correct, with every review so
 * far whole in the shared material. */
const revision = (start, c, fix) => ({ agent: 'creative-director',
  kind: 'submit', fix, shared: reviewShared(start.shared, c.reviews
    .map((x) => x.text)), extra: start.extra, builtFrom: start.builtFrom,
  version: c.doc.record.envelope.version });

/** Takes up the reviews a stopped run already paid for: the maker
 * answers the last one first, or, when it already has, the next review
 * is a later one. */
async function carryOn(w, base, c) {
  const none = { reviews: [], sentBack: false };
  if (!c.doc) return none;
  const had = reviewsOf(base.runsDir, c.doc.record.envelope.version,
    reviewPath(c.dir, ART, 1), printOf(c.doc.record.body));
  if (had.reviews.length === 0) return none;
  Object.assign(c, { reviews: had.reviews,
    approved: had.approved ? had.of : undefined,
    before: (await docOf(w, ART, had.of))?.record.body });
  return had;
}

/** The maker's runs and the reviews, over the product store. A third
 * review that still asks for changes, or a second gate fault, is a
 * refusal: the maker runs four times at most (start, one gate revision,
 * two review revisions). */
async function loop(w, order, life, base, deps, c) {
  const runs = [];
  c.doc = currentOf(await docOf(w, ART), life);
  // a document the store already holds (a run that stopped) is carried on
  const start = await startOf(w, order, base, c.kept, c.extra, c.benchRel,
    (life.after ?? 0) + 1, c.distinctRel, c.directions);
  let next = c.doc ? null : start;
  const spent = { gate: 0, review: 0 };
  const had = await carryOn(w, base, c);
  if (had.sentBack) {
    next = revision(start, c, [pointerOf(c.reviews.length)]);
  }
  spent.review = had.reviews.length;
  if (c.doc && !had.sentBack && !had.approved) {
    c.doc = await sealedVersion(w, c.doc, c.seal, c.docFile);
  }
  const made = async (brief) => {
    const r = await runOne(w, ART, life, brief, c.doc, base, deps);
    runs.push(r);
    if (r.ok) c.doc = currentOf(await docOf(w, ART), life);
    return r;
  };
  const remake = async (ruling) => {
    const next = revision(start, c, [ruling]);
    const r = await made({ ...next,
      shared: ruledShared(next.shared, ruling) });
    if (!r.ok) throw new Error(`${r.role}: ${r.why}`);
  };
  let ruled;
  for (let n = 0; n < 8; n++) {
    if (next) {
      const r = await made(next);
      if (!r.ok) return { runs, why: `make-run-failed: ${r.role}: ${r.why}` };
      next = null;
    }
    if (!c.doc) return { runs, why: `make-no-document: ${ART} was not `
      + 'submitted to the product store' };
    const j = await judge(w, order, base, deps, c);
    // a matter the judge or the director raised ends on its own reading
    const up = await hearConcept(c, j, base, { ...deps, remake });
    // made again under a ruling: that version is judged before any other
    if (up?.remade) { ruled = true; continue; }
    // a talk this round left without its confirmations holds here
    const left = await heldBefore(c, base, deps);
    if (left) return { runs, why: left };
    // stands, but a gate stopped it: that fault is lifted, the review runs
    if (up?.accept && j.kind === 'gate') {
      c.lifted = c.doc.record.envelope.version;
      continue;
    }
    if (j.approved || up?.accept) return { runs, doc: c.doc };
    if (up?.reject) {
      fileRuledOut(c, base);
      return { runs, why: refusalOf(base, 'make-ruled-out: the ruling on '
        + 'the open talk refuses this document', [up.reject]) };
    }
    const { kind, fix, whole } = j;
    if (kind === 'unscored') {
      return { runs, why: 'make-unscored: the review gave no `SCORE: '
        + 'n/100`, so nothing is filed' };
    }
    // no maker is paid for a correction whose review is held
    if (kind === 'held' || cardHeld(order, base, deps, c, 1)) {
      return { runs, why: refusalOf(base, 'make-lift-spent: the next '
        + 'review of this document is held, so nothing is filed', whole) };
    }
    if (spent[kind] >= REVISIONS[kind]) {
      if (ruled) fileRuledOut(c, base);
      return { runs, why: refusalOf(base,
        `${ruled ? 'make-ruled-out' : 'make-out-of-step'}: ${ART} still `
        + `fails after its ${kind} revision${REVISIONS[kind] > 1 ? 's' : ''}`
        + `${ruled ? ' and the ruled one' : ''}, so nothing is filed`,
        whole) };
    }
    spent[kind] += 1;
    next = revision(start, c, fix);
  }
  return { runs, why: 'make-out-of-step: too many runs' };
}

/** What the distinctness judge cost, from its file; 0 when none. */
const judgeCost = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')).costUsd ?? 0 : 0);

/** When the first run started (k = 0) or the last ended (k = -1); now,
 * when a resumed make had no run of its own. */
export function runTime(runs, k) {
  const run = runs.at(k)?.run;
  const at = k === 0 ? run?.startedAt : run?.endedAt;
  return uae(at ? Date.parse(at) : Date.now());
}

/** The record of the made concept, awaiting the director's sign-off. */
const talksOfRun = (c) => [...(c.wireTalks ?? []), ...c.talks.talks];

function recordOf(order, runs, c, cost) {
  return { artifact: ART, role: 'creative-director', kind: 'make',
    model: runs.at(-1)?.model ?? 'unknown',
    round: Math.max(1, runs.length),
    files: [rel(c.docFile)], findings: 0, points: [],
    returns: runs.filter((r) => r.kind === 'submit').length,
    decidedBy: null, done: true, started: runTime(runs, 0),
    finished: runTime(runs, -1),
    costUsd: cost, orderFileVersion: order.orderVersion ?? 1,
    reviewFile: rel(c.reviews.at(-1).abs),
    reviewFiles: c.reviews.map((x) => rel(x.abs)),
    talks: talksOfRun(c) };
}

/** `make <order> website-concept`: the whole step. `council`: the
 * council's run and held signed list (councilOf). */
export async function makeConcept(w, fileName, order, life, base, deps,
  council) {
  const dir = path.join(dirOf(fileName), 'docs');
  const c = { order, orderFile: fileName,
    docFile: path.join(dir, `${ART}.json`),
    dir, reviews: [],
    benchAbs: path.join(dir, `${ART}-bench.json`),
    distinctAbs: path.join(dir, `${ART}-distinct.json`),
    talks: talksAt(path.join(dir, `${ART}-talks.json`)) };
  c.benchRel = rel(c.benchAbs);
  c.distinctRel = rel(c.distinctAbs);
  const stuck = await heldBefore(c, base, deps, true);
  if (stuck) return refuse([stuck]);
  const rule = await import('../../packages/contract/src/index.ts');
  if (cardPickOf(order)) {
    return expandCard(w, fileName, order, life, base, deps, council, c, rule);
  }
  const set = conceptsOf(w.m, council.run, brandHeader(order), rule);
  const { cfg, ctx, wire } = await wired(deps, order, council.run,
    base.job, path.join(dir, `${ART}-wire.json`));
  if (!wire.ok) return refuse([`make-wire: the five fail the code checks: ${
    wire.faults.join(' | ')}`]);
  const five = applyDirections(set.five, wire);
  Object.assign(c, { ctx, directions: directionsBlock(wire,
    cfg.directorLed), seat: cfg.directorLed ? cfg.independentSeat : '',
    wireTalks: wire.talks });
  c.kept = [...five, ...set.spare];
  c.extra = set.extra;
  // the maker's `artifact_check` runs the gates `judge` runs (am-40)
  registerConceptGates(w, order, c.kept);
  order.barTest = barRecordOf(wire, cfg);
  const bn = ownerJudges(order) ? { costUsd: 0 }
    : await bench(base.job, five, deps, c.benchAbs, order);
  if (bn.beaten) return refuse([`make-bench: the five are beaten by the `
    + `owner's five (${bn.totals.ours} to ${bn.totals.theirs}); nothing `
    + 'is written']);
  return finishMake(w, fileName, order, life, base, deps, council, c,
    bn.costUsd + (wire.costUsd ?? 0));
}

/** Card path (LEDGER 4yg): the picked card alone, with no wire and no
 * bench. A paid run is refused while the review it ends in is held. */
async function expandCard(w, fileName, order, life, base, deps, council,
  c, rule) {
  // a stored document of the old five is not carried on: it is replaced
  const had = await docOf(w, ART);
  const own = had?.record.body.cardPick?.id === order.ownerPick.card.id;
  const from = had && !own ? { ...life,
    after: had.record.envelope.version } : life;
  const seal = (body) => sealCardLines(order, body);
  if (!deps.ask) {
    // the lift must name the version this run's review will judge: the
    // stored one, or the next when that one was already sent back
    const at = currentOf(had, from)?.record.envelope.version;
    const paid = at === undefined ? {} : reviewsOf(base.runsDir, at,
      reviewPath(c.dir, ART, 1), at === had.record.envelope.version
        ? printOf(had.record.body) : undefined);
    const held = paid.approved ? null : reviewBlock(order, base.runsDir,
      deps.loopCfg, at === undefined ? (from.after ?? 0) + 1
        // sent back, or filed with other text: judged as the next one
        : at + (paid.sentBack || (!paid.approved
          && refiled(seal, had, c.docFile)) ? 1 : 0));
    if (held) return refuse([held]);
  }
  c.kept = [cardConcept(order, pickedCard(order), brandHeader(order), rule)];
  Object.assign(c, { extra: 0, directions: '', seat: '', seal });
  registerConceptGates(w, order, c.kept);
  return finishMake(w, fileName, order, from, base, deps, council, c, 0);
}

/** The maker and review loop, then the record filed. `spent`: what the
 * steps before the maker cost. */
async function finishMake(w, fileName, order, life, base, deps, council, c,
  spent) {
  const made = await loop(w, order, life, base, deps, c);
  if (!made.doc) return refuse([made.why]);
  const kept = { ...order, signed: council.signed };
  const cost = made.runs.reduce((a, r) => a + (r.costUsd ?? 0), 0)
    + spent + judgeCost(c.distinctAbs)
    + c.reviews.reduce((a, x) => a + x.costUsd, 0);
  const rec = recordOf(order, made.runs, c, cost);
  const { envelope, body } = made.doc.record;
  c.seal?.(body);
  const bad = [...recordProblems(kept, [rec], deps.agents),
    ...(await refusalsOf(deps, kept, rec, { body }, life))];
  if (bad.length > 0) return refuse(bad.map((b) => `make-gate: ${b}`));
  await supersede(w, fileName, order, ART, c.docFile);
  const text = json({ envelope, body });
  writeAtomic(c.docFile, text);
  // the sign-off is for this text alone, the one the review approved
  rec.docMark = markOf(text);
  order.signed = council.signed;
  order.records.push(rec);
  order.approvals = [...(order.approvals ?? []), trailOf(ART,
    rec.role, rec.finished, rec.docMark)];
  await logRuns(w, ART, [rec], made.runs.length > 0 ? made.runs.slice(-1)
    : [{ version: envelope.version }]);
  deps.write(fileName, order);
  console.log(`RECORDED ${ART} make by ${rec.role} (USD `
    + `${cost.toFixed(4)})\nAWAITING the creative director's sign-off: `
    + 'signoff <order> website-concept (LEDGER 4ld, 4qp)');
}

/** The flow's own gates on the record (`step` applies the same). */
async function refusalsOf(deps, order, rec, doc, life) {
  const { refusals } = deps.refusals ? deps : await import(
    '../visual-flow.mjs');
  return refusals(order, rec, doc, life.needs, life.prod, life.row);
}
