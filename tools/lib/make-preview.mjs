// `make <order> concept-preview` (LEDGER 4qf, 4qg, 4qh): for each of the
// five kept concepts of the filed website-concept document, the
// generation specialist's seat writes one image prompt, Nano Banana 3
// makes one PNG, and the creative director's seat judges it against the
// reference list and the concept (tools/lib/preview-run.mjs). The order
// records, per concept, the image, its prompt, its verdict, whether it
// passed or is held and why, and what it cost. A held concept never
// stops the run (LEDGER 4mq), and no money figure does (4ys): spend is
// metered and reported.
import { holdRuled } from './floor-hold.mjs';
import { guidesText } from './prompt-write.mjs';
import { ENDPOINT } from './preview-image.mjs';
import { ownerPickedIds } from './owner-pick.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { buildSystem } from '../media-review.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { orderContext } from './order-context.mjs';
import { keepOrderFile } from './order-profile.mjs';
import { poolBlock } from './gen-loop-pool.mjs';
import { loopConfig } from './gen-loop-config.mjs';

// the pool segments of the website service go to the writer and the
// judge with the order's context (4ty, 4tz)
const POOL = (c = loopConfig()) => poolBlock(['website'], c);
const withPool = (ctx, p) => `${ctx}\n\n[rules of the services]\n${p.text}`;
import { sharedOf } from './make-text.mjs';
import { guidelinesOf } from './website-steps.mjs';
import { dirOf, json, logEvent, refuse, rel, uae } from './make-util.mjs';
import { limitsOf } from './spend-rule.mjs';
import { jobDir, readUsage, withUsage } from './usage.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { JUDGE, WRITER, writerModel, writerTask } from './preview-prompt.mjs';
import { imageSeam, previewOne } from './preview-run.mjs';
import {
  PREVIEW, previewOf, recordOf, supersedePreview, tmpDir,
} from './preview-flow.mjs';
import { conceptFingerprint } from './step-loop.mjs';
import { preflightAll, seatFaults } from './preview-preflight.mjs';
import { captureFaults } from './preview-capture-probe.mjs';
import { wordmarkFile } from './preview-image.mjs';
import { costLine, estimate, readPrices } from './preview-cost.mjs';
import { runPool, sizeOf } from './preview-pool.mjs';
import { previewFactsOf } from './preview-facts.mjs';
import { assertNoModelJudge, ownerJudges } from './judge-by.mjs';
import { summaryLines, summaryOf, writeSummary } from './preview-summary.mjs';
import { writeAtomic } from './atomic-write.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = [
  'page-layout',
  'headline-hook',
  'colour-type',
];
const JUDGES = ['judge:page-layout'];

const list = (v) => (Array.isArray(v) ? v : []);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** The hold of a floor talk no command prints: the verdict is kept
 * beside its talk, where the release opens it, and a held one has its
 * row. */
function holdKept(a, v, deps) {
  fs.writeFileSync(a.out, `${JSON.stringify({ jobNumber: a.job, ...v,
    orderFile: path.resolve(deps.file) }, null, 2)}\n`);
  holdRuled({ out: a.out, job: a.job, kind: 'pictures', subject: a.subject,
    root: deps.jobsRoot }, v.talk);
}

/** The seams of a run: the real ones, each replaceable by a test's. */
export function seamsOf(order, opts, deps) {
  const model = deps.model ?? writerModel(root);
  const meter = (role, fn) => withUsage({
    actions: role === JUDGE ? JUDGES : ACTIONS,
    job: opts['job-number'],
    step: PREVIEW, role, service: 'website', root: deps.jobsRoot,
    spend: order.spend }, fn);
  const ask = deps.ask ?? ((r) => meter(WRITER, () => claudeAsk(r)));
  const talkAsk = deps.talkAsk ?? deps.ask ?? (({ agent, ...q }) =>
    meter(agent, () => claudeAsk(q)));
  const image = deps.image ?? ((a) => meter(WRITER, () => imageSeam({
    client: order.orderId })(a)));
  const gate = deps.floorGate ?? (async (a) => (await import(
    '../floor-gate.mjs')).floorVerdict(a));
  // The judge's seat, metered: its context names the order (am-35).
  const floor = deps.floor ?? ((a) => meter(JUDGE, async () => {
    assertNoModelJudge(order, 'the floor judge');
    const v = await gate({ judgeBy: order.judgeBy, kind: 'pictures', job: a.job,
      subject: a.subject, sector: a.sector, round: a.round, ours: a.ours,
      concept: a.concept, out: a.out,
      context: withPool(orderContext(order), POOL()) });
    if (v.talk) holdKept(a, v, deps);
    return v;
  }));
  return { model, one: deps.previewOne ?? previewOne,
    d: { ask, talkAsk, image, floor } };
}

/** The five kept concepts of the order's filed concept document. */
function conceptsOf(order) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const text = rec?.files?.[0] ? fs.readFileSync(rec.files[0], 'utf8') : '';
  const body = text ? JSON.parse(text).body : null;
  return { body, five: ownerPickedIds(order, list(body?.landingConcepts)
    .filter((c) => c.status === 'approved')) };
}

/** The facts every concept's run shares. */
async function factsOf(w, order, opts, deps, model) {
  const m = deps.m ?? w.m;
  const c = await import('../../packages/contract/src/index.ts');
  const sector = c.marketingFloorSectorOf(order.sector) ?? 'all';
  const text = order.businessRead?.file
    && fs.existsSync(order.businessRead.file)
    ? fs.readFileSync(order.businessRead.file, 'utf8') : undefined;
  const limits = await import('../../packages/media-gen/src/'
    + 'prompt-limits.ts');
  return { order, opts, m, root, model, before: previewOf(order)?.doc,
    orderFile: path.resolve(deps.file),
    sector: order.sector ?? sector,
    job: opts['job-number'], jobsRoot: deps.jobsRoot, judge: judgeOf(),
    docs: path.join(dirOf(deps.file), 'docs'),
    system: buildSystem(WRITER).text,
    shared: `${sharedOf(order, text)}\n\n${guidelinesOf(deps.premake).text}`,
    // the profile as any write of the order leaves it, filed first: a held
    // row written later must not change what a passed concept was judged on
    context: withPool(orderContext(keepOrderFile(path.resolve(deps.file),
      order)), POOL()), pool: POOL().segments,
    suite: suiteRecordOf(order),
    pf: previewFactsOf(order, suiteRecordOf(order)),
    limits: deps.limits ?? limitsOf(order), tmp: tmpDir(),
    limit: deps.limit ?? limits.LIMITS['nano-banana'].hardChars,
    ...(deps.wordmark ? { wordmark: deps.wordmark }
      : { wordmarkOf: (c) => wordmarkFile(order, opts, c) }) };
}

/** One concept, never stopping the run: a failure holds that concept. */
async function safely(c, i, d, one) {
  try { return await one(c, i, d); } catch (e) {
    return { concept: c.id, headline: c.headline, outcome: 'held',
      rounds: 1, costUsd: 0,
      reasons: [`the call failed: ${String(e.message)}`] };
  }
}

/** The judge seat's model, as org/runtime.json gives it. */
const judgeOf = () => JSON.parse(fs.readFileSync(path.join(root, 'org',
  'runtime.json'), 'utf8')).models['creative-director'];

/** The estimate: the writer's input is the real task of the longest
 * concept (am-34), the rest are the table's allowances. */
function costOf(five, i) {
  const chars = Math.max(...five.map((c) => i.system.length + writerTask({
    concept: c, shared: i.shared, context: i.context, refs: [], limit:
      i.limit, fix: [] }).length))
    + guidesText(ENDPOINT).length;
  return estimate(readPrices(path.join(root, 'tools', 'lib',
    'usage-prices.json')), { writer: i.model, judge: i.judge, n:
    five.length, writerChars: chars });
}

/** What the run cost: every usage line of the job written for this step
 * since the run began, the writer's prompt calls included (metered,
 * though not capped) (am-34); the rows' own sums when no line was
 * written (a test's fakes). */
export function runCost(rows, i, started) {
  const dir = i.jobsRoot && i.job ? jobDir(i.jobsRoot, i.job) : null;
  const since = Date.parse(started);
  const lines = dir ? readUsage(dir).filter((l) => l.step === PREVIEW
    && Date.parse(l.at) >= since && typeof l.costUsd === 'number') : [];
  return lines.length > 0 ? lines.reduce((a, l) => a + l.costUsd, 0)
    : rows.reduce((a, r) => a + r.costUsd, 0);
}

/** `make <order> concept-preview --job-number n [--preflight]`. */
export async function makePreview(w, fileName, order, life, deps) {
  const { body, five } = conceptsOf(order);
  if (five.length === 0) return refuse(['make-preview: the order holds no '
    + 'filed website-concept with approved concepts']);
  const opts = deps.opts ?? {};
  const { model, d, one } = seamsOf(order, opts, deps);
  const i = await factsOf(w, order, opts, deps, model);
  if (opts.preflight !== undefined) {
    const ready = await preflightAll(five, { ...i, imageUsd: costOf(five, i)
      .image }, deps.captureProbe ?? captureFaults);
    return console.log(`PREFLIGHT ${PREVIEW}: ${ready} of ${five.length} `
      + 'ready; no model call, no image call, no judge call');
  }
  const bad = seatFaults(root, order);
  if (bad.length > 0) return refuse(bad.map((b) => `make-preview: ${b}`));
  const est = costOf(five, i);
  console.log(costLine(est));
  const started = uae(Date.now());
  const rows = [];
  // The concepts run side by side (default 5); one ledger holds what
  // they have spent together, for the order's spend rule.
  const size = sizeOf(deps.concurrency ?? opts.concurrency);
  // No cap stops the run; the team is told at three times its estimate.
  const run = { ...i, ledger: { cost: 0 },
    noticeMicros: Math.round(3 * est.base * 1e6) };
  try {
    rows.push(...await runPool(five, size, (c) => safely(c, run, d, one),
      progress));
  } finally { fs.rmSync(i.tmp, { recursive: true, force: true }); }
  const cost = runCost(rows, i, started);
  const sum = summaryOf(rows, cost, { estimateUsd: est.base,
    noticeAtUsd: run.noticeMicros / 1e6 });
  writeSummary(i.docs, sum);
  for (const l of summaryLines(sum)) console.log(l);
  const docFile = path.join(i.docs, `${PREVIEW}.json`);
  const doc = { artifact: PREVIEW, body: { fingerprint:
    conceptFingerprint(list(body.landingConcepts)), previews: rows,
  costUsd: Number(cost.toFixed(4)) } };
  const rec = recordOf(order, rows, docFile, model, started, cost);
  return fileIt(w, fileName, order, life, { rec, doc, docFile, rows, cost },
    deps);
}

/** One line as each concept finishes, so a long run shows progress. */
function progress(r, _at, finished, total) {
  console.log(`  [${finished}/${total}] ${r.concept}: ${r.outcome} `
    + `(USD ${r.costUsd})`);
}

/** Files the document and the record through the flow's own gates. */
async function fileIt(w, fileName, order, life, k, deps) {
  const bad = deps.refusals(order, k.rec, k.doc, life.needs, life.prod,
    life.row);
  if (bad.length > 0) return refuse(bad.map((b) => `make-gate: ${b}`));
  const c = await import('../../packages/contract/src/index.ts');
  const shape = c.MarketingConceptPreviewBody.safeParse(k.doc.body);
  const why = shape.success ? c.marketingConceptPreviewProblems(shape.data)
    : shape.error.issues.slice(0, 3).map((x) => x.path.join('.'));
  if (why.length > 0) return refuse([`make-shape: the preview record `
    + `does not match its contract: ${why.join('; ')}`]);
  supersedePreview(order, fileName);
  fs.mkdirSync(path.dirname(k.docFile), { recursive: true });
  writeAtomic(k.docFile, json(k.doc));
  order.records.push(k.rec);
  const passed = k.rows.filter((r) => r.outcome === 'passed').length;
  if (passed > 0 && !ownerJudges(order)) {
    order.signed = [...new Set([...order.signed, PREVIEW])];
  }
  await logEvent(w, { kind: 'agent', id: WRITER }, 'version-saved', PREVIEW,
    `${PREVIEW}-v1`, `${WRITER} made ${PREVIEW}: ${passed} of ${
      k.rows.length} passed (USD ${k.cost.toFixed(4)})`);
  deps.write(fileName, order);
  for (const r of k.rows) console.log(`  ${r.concept}: ${r.outcome}${
    r.outcome === 'held' ? ` (${r.reasons.join('; ')})`
      : r.outcome === 'awaiting-owner' ? ` (${r.image})` : ''}`);
  console.log(`RECORDED ${PREVIEW} make by ${WRITER}: ${passed} of ${
    k.rows.length} passed (USD ${k.cost.toFixed(4)}); ${rel(k.docFile)}`);
}
