// `visual-flow.mjs cards-preview <order.json> --preflight | --rehearse
// | --paid --job-number <n>` with `--screens-dir`, `--brand-dir`,
// `--cards <concept-cards.json>` and `--out <dir>` (LEDGER 4yh).
// --preflight prints readiness and the estimate, no call. --rehearse
// runs the whole path on stand-ins at USD 0 into a temporary folder
// (the image request is planned for real). --paid is the one way this
// path reaches the network.
import { readCost } from './rule-price.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cardFacts, cardRefs } from './card-preview.mjs';
import { holdFor, unreadFaults } from './needed-file.mjs';
import { standInWriter, writerModel } from './card-prompt-write.mjs';
import { jobLines, planOf } from './card-preview-plan.mjs';
import { runCardPreviews, TRIES } from './card-preview-run.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { makeImage } from './preview-image.mjs';
import { onRecord } from './prompt-write.mjs';
import { gatewayFaults } from './preview-preflight.mjs';
import { estimate, readPrices } from './preview-cost.mjs';
import { conceptOf } from './concept-of.mjs';
import { STILL_WAITS, stillOnly } from './still-only.mjs';
import { choiceOf, gateProblems } from './screen-choice-command.mjs';
import { withUsage } from './usage.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['website-guide', 'judge:picture-product',
  'judge:web-concept',
  'judge:page-layout', 'judge:logo-mark'];

const ROOT = new URL('../../', import.meta.url);
const USAGE = 'usage: node tools/visual-flow.mjs cards-preview '
  + '<order.json> --preflight | --rehearse | --paid --job-number <n> '
  + '[--screens-dir d] [--brand-dir d] [--out d]';

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const readerModel = () => json(new URL('org/runtime.json', ROOT))
  .models['quality-reviewer'];

/** The shown cards of the filed record, their slots filled; with the
 * job's usage `lines`, each with its plan call (or why it has none). */
export function shownCards(file, lines) {
  const rec = json(file);
  if (rec.status === 'held') {
    throw new Error('the card set is held; no picture is made of it (4yg)');
  }
  return rec.shown.map((id) => {
    const kept = rec.kept.find((k) => k.id === id);
    return { ...kept.filled, note: kept.scores?.why,
      ...(lines ? planOf(kept, rec, lines) : {}) };
  });
}

const COUNTED_TRY_USD = 2.6;

/** The estimate of `n` cards: a picture and a reading each, and the
 * worst case with the remake. */
export function cardEstimate(n, model) {
  const e = estimate(readPrices(new URL('tools/lib/usage-prices.json',
    ROOT)), { writer: model, judge: model, n });
  const w = estimate(readPrices(new URL('tools/lib/usage-prices.json',
    ROOT)), { writer: writerModel(), judge: model, n });
  // the prompt and its second reading, then the picture and its reading;
  // never under what a try was counted at (USD 5.14 for two, card-b-1,
  // 2026-12-24)
  const base = n * Math.max(COUNTED_TRY_USD,
    e.image + e.writer + 2 * w.writer);
  return { base, worst: base * TRIES };
}

/** A stand-in picture and reading: the real plan, no network. */
function standIns(cards, { facts, order, opts }) {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ'
    + 'AAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const image = (a) => makeImage(a, { run: async () => ({ ok: true,
    files: [png], cost: 0 }) });
  const ask = async (q) => {
    if (q.prompting) return standInWriter(q);
    const { card } = q;
    const c = cards.find((x) => x.id === card);
    const ids = cardRefs(c, order, opts).screens.map((s) => s.id);
    return { costUsd: 0, text: JSON.stringify({ faults: [],
      logo: { differences: [] },
      screens: ids.map((id) => ({ id, differences: [] })), lines: [
      c.headline, c.lead, ...facts.products, ...facts.actions,
      ...facts.marks] }) };
  };
  return { image, ask };
}

/** Each card's readiness and prompt length, printed. */
function preflight(cards, i, model) {
  let ready = 0;
  const job = i.opts['job-number'];
  const gate = job ? gatewayFaults({ job, order: i.order, judge: model,
    jobsRoot: process.env.MF_JOBS_ROOT }) : [];
  for (const c of cards) {
    const r = cardRefs(c, i.order, i.opts);
    const ids = r.screens.map((s) => s.id);
    r.reasons.push(...gate, ...(c.planWhy ? [c.planWhy] : []));
    if (r.reasons.length === 0) ready += 1;
    console.log(`  ${c.id}: ${r.reasons.join('; ') || `ready (screens: ${
      ids.join(', ')}; wordmark ${path.basename(r.wmFile)})`}`);
  }
  console.log(`  ${readCost('website', cards.length).line}`);
  const e = cardEstimate(cards.length, model);
  console.log(`ESTIMATE cards-preview: ${cards.length} cards, USD ${
    e.base.toFixed(2)}; at worst (every card remade) USD ${
    e.worst.toFixed(2)}; ready ${ready}/${cards.length}`);
  if (ready < cards.length) process.exitCode = 1;
}

const report = (s, out) => {
  for (const r of s.cards) {
    console.log(`  ${r.card}: ${r.outcome} (${r.rounds} round(s), ${
      r.seconds}s, USD ${r.costUsd}) ${r.reasons.join('; ')}`);
  }
  console.log(`${s.passed}/${s.total} passed; USD ${s.costUsd}; ${out}`);
};

/** The facts of the run from the order's file and the options. */
function inputsOf(orderFile, opts, order) {
  const docs = path.join(path.dirname(path.resolve(orderFile)), 'docs');
  const job = opts['job-number'];
  const cards = shownCards(opts.cards ?? path.join(docs,
    'concept-cards.json'), job ? jobLines(process.env.MF_JOBS_ROOT, job)
    : undefined);
  const out = opts.out ?? (opts.paid ? path.join(docs, 'card-preview')
    : fs.mkdtempSync(path.join(os.tmpdir(), 'card-preview-')));
  fs.mkdirSync(out, { recursive: true });
  // a paid run's held rows lie with its order, whatever --out says
  const home = opts.paid ? path.dirname(path.resolve(orderFile)) : undefined;
  return { cards, i: { order, opts, out, home,
    facts: cardFacts(order) } };
}

// the prompt's writer is a picture maker: its action's rules and guides
// (4zn), never actions found in the words of the guides it is sent
const MAKER = ['picture-place', 'picture-product'];
export const askOf = (ask) => (q) => ask(q.prompting
  ? { ...q, actions: MAKER, actionText: q.system }
  : { ...q, actions: ACTIONS });

/** The paid run, every call on the job's spend line. */
async function paidRun(cards, i, model) {
  const ctx = {
    job: i.opts['job-number'], step: 'cards-preview',
    service: 'website', role: 'generation-specialist',
    root: process.env.MF_JOBS_ROOT, spend: i.order.spend };
  return withUsage(ctx, () => runCardPreviews(cards, i,
    { image: onRecord(i.out, (a) => makeImage(a)),
      ask: askOf(claudeAsk), model }));
}

/** The command. `io`: { read } (the order's reader). */
export async function cardsPreviewCommand(orderFile, opts, io) {
  const paid = opts.paid === true;
  const refuse = (why) => { console.log(why); process.exitCode = 1; };
  if (!opts.preflight && !opts.rehearse && !paid) return refuse(USAGE);
  if (paid && !opts['job-number']) {
    return refuse('REFUSED: a paid run needs --job-number (its spend line)');
  }
  const order = io.read(orderFile);
  const unread = holdFor(orderFile, opts['job-number'], unreadFaults(order));
  if (unread.length) return refuse(`REFUSED: ${unread.join('; ')}`);
  const { cards, i } = inputsOf(orderFile, opts, order);
  const model = readerModel();
  const concept = paid ? conceptOf(i.order) : null;
  if (concept && stillOnly(concept, i.order)
    && cards.some((c) => c.id === concept.id)) {
    return refuse(`REFUSED: ${STILL_WAITS}`);
  }
  const choice = choiceOf(orderFile);
  const missing = gateProblems(choice, suiteRecordOf(i.order)?.live ?? []);
  if (paid && missing.length) return refuse(`REFUSED: ${missing.join('; ')}`);
  if (choice && !missing.length) i.opts = { ...opts, choice };
  if (opts.preflight) return preflight(cards, i, model);
  const s = paid ? await paidRun(cards, i, model) : await runCardPreviews(
    cards, i, { ...standIns(cards, i), model });
  report(s, i.out);
  if (s.passed < s.total) process.exitCode = 1;
}
