// `make <order> concept-preview` (LEDGER 4qe): for each of the five
// kept concepts of the filed website-concept document, the web
// developer's seat builds one static page, the code gates and the floor
// gate judge it (tools/lib/preview-run.mjs), and the order records, per
// concept, the page, its captures, its verdict, whether it passed or is
// held and why, and what it cost. A held concept never stops the run
// (LEDGER 4mq). Spend is metered under the order's spend rule.
import fs from 'node:fs';
import path from 'node:path';
import { buildSystem } from '../media-review.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { orderContext } from './order-context.mjs';
import { sharedOf } from './make-text.mjs';
import { dirOf, json, logEvent, refuse, rel, uae } from './make-util.mjs';
import { limitsOf } from './spend-rule.mjs';
import { withUsage } from './usage.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { MAKER, makerModel } from './preview-maker.mjs';
import { previewOne } from './preview-run.mjs';
import {
  PREVIEW, recordOf, supersedePreview, tmpDir,
} from './preview-flow.mjs';
import { conceptFingerprint } from './step-loop.mjs';
import { fetchFont } from './preview-google.mjs';
import { knownFamilies, preflightOne } from './preview-preflight.mjs';
import {
  capturePreview, probeFonts, serve,
} from './preview-browser.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** The seams of a run: the real ones, each replaceable by a test's. */
export function seamsOf(order, opts, deps) {
  const model = deps.model ?? makerModel(root);
  const ask = deps.ask ?? ((r) => withUsage({ job: opts['job-number'],
    step: PREVIEW, role: MAKER, root: deps.jobsRoot },
  () => claudeAsk(r)));
  const floor = deps.floor ?? (async (a) => (await import(
    '../floor-gate.mjs')).floorVerdict({ kind: 'page', job: a.job,
    subject: a.subject, sector: a.sector, round: a.round,
    'ours-dir': a.dir, out: a.out }));
  return { model, one: deps.previewOne ?? previewOne, d: { ask, floor,
    serve: deps.serve ?? serve,
    probe: deps.probe ?? probeFonts,
    capture: deps.capture ?? capturePreview,
    fetchFont: deps.fetchFont ?? fetchFont } };
}

/** The five kept concepts of the order's filed concept document. */
function conceptsOf(order) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const text = rec?.files?.[0] ? fs.readFileSync(rec.files[0], 'utf8') : '';
  const body = text ? JSON.parse(text).body : null;
  return { body, five: list(body?.landingConcepts).filter((c) =>
    c.status === 'approved') };
}

/** The facts every concept's run shares. */
async function factsOf(w, order, opts, deps, model) {
  const m = deps.m ?? w.m;
  const c = await import('../../packages/contract/src/index.ts');
  const sector = c.marketingFloorSectorOf(order.sector) ?? 'all';
  const text = order.businessRead?.file
    && fs.existsSync(order.businessRead.file)
    ? fs.readFileSync(order.businessRead.file, 'utf8') : undefined;
  return { order, opts, m, root, model, sector: order.sector ?? sector,
    job: opts['job-number'], docs: path.join(dirOf(deps.file), 'docs'),
    system: buildSystem(MAKER).text, shared: sharedOf(order, text),
    context: orderContext(order), suite: suiteRecordOf(order),
    limits: deps.limits ?? limitsOf(order), tmp: tmpDir(),
    guidelines: deps.guidelines ?? m.marketingFloorGuidelinesInUse(sector,
      'page', root) };
}

/** One concept, never stopping the run: a failure holds that concept. */
async function safely(c, i, d, one) {
  try { return await one(c, i, d); } catch (e) {
    return { concept: c.id, headline: c.headline, page: `docs/${
      PREVIEW}/${c.id}/index.html`, outcome: 'held', rounds: 1,
    reasons: [`the call failed: ${String(e.message).slice(0, 300)}`],
    costUsd: 0 };
  }
}

/** The free preflight of every concept, printed: "ready" or each reason.
 * Returns how many are ready. A font that cannot be fetched is told
 * here; the run holds the concept only when the page's own families
 * cannot be loaded. */
async function preflight(five, i, d) {
  const cache = path.join(i.docs, PREVIEW, '_fonts');
  const known = await knownFamilies(cache, d);
  let ready = 0;
  for (const c of five) {
    const r = await preflightOne(c, i, d, cache, known).catch((e) => ({
      reasons: [`preflight failed: ${String(e.message).slice(0, 200)}`],
      families: [] }));
    if (r.reasons.length === 0) ready += 1;
    const fonts = r.families.length > 0 ? ` (fonts: ${r.families
      .join(', ')})` : '';
    console.log(`  ${c.id}: ${r.reasons.length === 0 ? `ready${fonts}`
      : `${r.reasons.join('; ')}${fonts}`}`);
  }
  return ready;
}

/** `make <order> concept-preview --job-number n [--preflight]`. */
export async function makePreview(w, fileName, order, life, deps) {
  const { body, five } = conceptsOf(order);
  if (five.length === 0) return refuse(['make-preview: the order holds no '
    + 'filed website-concept with approved concepts']);
  const opts = deps.opts ?? {};
  const { model, d, one } = seamsOf(order, opts, deps);
  const i = await factsOf(w, order, opts, deps, model);
  const ready = await preflight(five, i, d);
  if (opts.preflight !== undefined) return console.log(`PREFLIGHT ${PREVIEW}: ${
    ready} of ${five.length} ready; no model call, no capture`);
  const started = uae(Date.now());
  const rows = [];
  try { for (const c of five) rows.push(await safely(c, i, d, one)); } finally {
    fs.rmSync(i.tmp, { recursive: true, force: true });
  }
  const cost = rows.reduce((a, r) => a + r.costUsd, 0);
  const docFile = path.join(i.docs, `${PREVIEW}.json`);
  const doc = { artifact: PREVIEW, body: { fingerprint:
    conceptFingerprint(list(body.landingConcepts)), previews: rows,
  costUsd: Number(cost.toFixed(4)) } };
  const rec = recordOf(order, rows, docFile, model, started, cost);
  return fileIt(w, fileName, order, life, { rec, doc, docFile, rows, cost },
    deps);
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
  fs.writeFileSync(k.docFile, json(k.doc));
  order.records.push(k.rec);
  const passed = k.rows.filter((r) => r.outcome === 'passed').length;
  if (passed > 0) order.signed = [...new Set([...order.signed, PREVIEW])];
  await logEvent(w, { kind: 'agent', id: MAKER }, 'version-saved', PREVIEW,
    `${PREVIEW}-v1`, `${MAKER} made ${PREVIEW}: ${passed} of ${
      k.rows.length} passed (USD ${k.cost.toFixed(4)})`);
  deps.write(fileName, order);
  for (const r of k.rows) console.log(`  ${r.concept}: ${r.outcome}${
    r.outcome === 'held' ? ` (${r.reasons.join('; ').slice(0, 200)})` : ''}`);
  console.log(`RECORDED ${PREVIEW} make by ${MAKER}: ${passed} of ${
    k.rows.length} passed (USD ${k.cost.toFixed(4)}); ${rel(k.docFile)}`);
}
