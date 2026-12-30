// The later steps of a website order as functions the engine calls
// (LEDGER 4lc, 4qp): pictures, visuals, design, motion and the build.
// Each reads only the order file and its filed records, refuses with
// the same gates the flow's CLI uses (it files through the flow's own
// `step` and `build` commands, so no gate is copied), and runs its
// maker only when the order has a spend allowance. A maker is a
// function the caller supplies: ({ step, order, file, jobNumber,
// limits }) -> { records: [rec...], doc?, build?: rec }. Without a
// maker for a step the step is refused, never faked.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { orderIsPaid } from './order-wiring.mjs';
import { payHolds } from './pay-first.mjs';
import { readBackHolds } from './read-back.mjs';
import { questionHolds } from './client-questions.mjs';
import { limitsOf } from './spend-rule.mjs';
import { config as premakeConfig, premake } from './pre-make.mjs';
import { stateOf } from './website-state.mjs';
import { guidelinesOf } from './plan-guidelines.mjs';
import { passThrough } from './owner-through.mjs';
export { JUDGE } from './judge-seat.mjs';
/** Loaded when asked: the judge reads the make tools, which read this. */
export const judgeStep = async (ctx) => (await import(
  './picture-judge.mjs')).judgeStep(ctx);
import { ARABIC_GATE, approveHeadlines, arabicHeadlineProblems, pickOf }
  from './arabic-headlines.mjs';
import { conceptOf } from './website-makers.mjs';
import { inStep, orderIdOf } from './generation-lift.mjs';
import { onCardPath } from './card-path.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { keepOrderFile } from './order-profile.mjs';
import { pickedFaults } from './build-match.mjs';
import { fillCardPictures } from './card-concept-pictures.mjs';
import { forgetPaid } from './website-paid.mjs';
import { designRich, writePlan } from './rich-media-record.mjs';
import { askJudge } from './silent-judge.mjs';

export const BOUND = ['website-concept-pictures',
  'website-visuals', 'website-design', 'website-motion', 'website-build'];

/** The pre-make kind of each step that makes something to look at
 * (LEDGER 4tp, 4tr): the gate sees the plan before any spend. */
export const VISUAL_KIND = { 'website-concept': 'website-concept',
  'card-preview': 'pictures', 'concept-preview': 'concept-preview',
  'website-concept-pictures': 'pictures', 'website-visuals': 'pictures',
  'website-design': 'website',
  'website-motion': 'film', 'website-build': 'website' };

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

// the guideline files the gate names (4tn) and their text: one copy
export { guidelinesOf };

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const fail = (code, message) => ({ ok: false, code, message });

/** The order's spend allowance: a recorded spend rule, a paid order,
 * or our own site. The same test the engine's guard applies. */
export function allowance(order, step, o = {}) {
  const kind = VISUAL_KIND[step];
  const cfg = o.premake ?? premakeConfig();
  const refused = kind ? premake({ kind, madeBy: 'agent-flow', inputs: [],
    prompt: '', checklist: o.checklist ?? guidelinesOf(cfg).files },
  { config: o.premake }) : [];
  if (refused.length > 0) return { ok: false, reason: `premake: ${refused
    .map((r) => `${r.rule}: ${r.why}`).join('; ')}` };
  // the one list of holds (order-holds): pay-first, read-back, questions
  const held = [...payHolds(order, step), ...readBackHolds(order, step),
    ...questionHolds(order, step)];
  if (held.length > 0) return { ok: false, reason: held.join('; ') };
  return order.spend || orderIsPaid(order) || order.ownSite
    ? { ok: true }
    : { ok: false, reason: 'no spend rule and no payment recorded' };
}

/** True when the step is already filed (a re-tick does nothing). */
const filed = (order, step) => (order.signed ?? []).includes(step);

/** Files one record through the flow's own gate; the flow sets
 * `process.exitCode` when it refuses. */
async function fileThrough(flow, argv) {
  process.exitCode = 0;
  const lines = [];
  const log = console.log;
  console.log = (...a) => { lines.push(a.join(' ')); };
  try { await flow.main(argv); } finally { console.log = log; }
  const refused = process.exitCode !== 0;
  process.exitCode = 0;
  return { refused, lines };
}

/** The Arabic editor's approval of the picked concept's headlines
 * (LEDGER 4qg, 4mn): asked once through the gate when it is missing,
 * and refused when it still is. `gate` is absent where no seat is
 * connected: the step then waits, never passes. */
async function arabicHold(step, file, gate, jobNumber) {
  const concept = () => conceptOf(readJson(file));
  let bad = arabicHeadlineProblems(step, readJson(file), concept());
  // the seats are asked only about the picked concept itself
  const c = concept();
  if (bad.length > 0 && gate && c && c.id === pickOf(readJson(file))) {
    await approveHeadlines(file, c, gate, { jobNumber });
    bad = arabicHeadlineProblems(step, readJson(file), concept());
  }
  return bad.length > 0 ? fail('not-connected', bad.join('; ')) : null;
}

/** The bound function of a step: ctx { file, flow, makers, jobNumber }. */
export async function runBound(step, ctx) {
  const { file, flow, makers = {}, jobNumber } = ctx;
  if (!BOUND.includes(step)) return fail('failed',
    `no flow function is bound to ${step}`);
  const order = readJson(file);
  if (filed(order, step)) return { ok: true, note: `${step} already filed` };
  const may = allowance(order, step, { premake: ctx.premake,
    checklist: ctx.checklist });
  if (!may.ok) return fail('not-connected', may.reason);
  const at = stateOf(order, file).step;
  if (at !== step) return fail('failed',
    `${step} is out of sequence: the order stands at ${at}`);
  // never a second paid picture: the card's own is filed (4yg)
  if (step === 'website-concept-pictures' && onCardPath(order)) {
    return fillCardPictures(file);
  }
  // the build takes the picture the client picked, never a newer one
  if (step === 'website-build') {
    const unnoted = !order.picks?.at(-1)?.print;
    const lost = pickedFaults(order, file);
    if (lost.length > 0) return fail('not-connected', lost.join('; '));
    if (unnoted && order.picks?.at(-1)?.print) {
      writeAtomic(file, `${JSON.stringify(keepOrderFile(file, order),
        null, 2)}\n`);
    }
  }
  const held = await arabicHold(step, file, makers[ARABIC_GATE],
    jobNumber);
  if (held) return held;
  const make = makers[step];
  if (!make) return fail('not-connected',
    `no maker is connected for ${step}`);
  // what the flow would refuse whatever is made is asked before it is
  // paid for (22 December: a finished design was refused at the filing)
  const early = flow?.earlyFaults?.(order, step) ?? [];
  if (early.length > 0) return fail('not-connected', early.join('; '));
  // the owner's lift of the review hold reaches this step's generations
  // a maker who gives nothing back is silent, not refused: the clock asks
  // it again on one row, and the order goes on once it answers
  const asked = await askJudge({ file, job: jobNumber,
    matter: `${step}:silent`, seat: step === 'website-build'
      ? 'web-developer' : 'generation-specialist', what: step },
  () => inStep({ order: orderIdOf(order, file),
    artifact: step, runsDir: path.join(path.dirname(file), 'lifts') },
  () => make({ step, order, file, jobNumber, limits: limitsOf(order),
    guidelines: guidelinesOf(ctx.premake ?? premakeConfig()) })));
  if (asked.silent) return fail('not-connected', asked.silent);
  const made = asked.got;
  if (made?.ok === false) return made;
  if (made?.waits) return { ok: true, note: made.message };
<<<<<<< HEAD
  if (step === 'floor-guidelines') return made?.ok === false ? made
    : { ok: true };
||||||| merged common ancestors
  if (step === 'floor-guidelines') return made?.ok === false ? made
    : { ok: true };
  // 5bb: the built folder's plan comes from the order's records, or the
  // step is refused
  const dir = step === 'website-build' && made.records?.find((r) =>
    r.buildDir)?.buildDir;
  if (dir) {
    const bad = writePlan(order, path.resolve(path.dirname(file), dir));
    if (bad.length) {
      forgetPaid(file, step);
      return fail('failed', bad.join('; '));
    }
  }
=======
  // 5bb: the built folder's plan comes from the order's records, or the
  // step is refused
  const dir = step === 'website-build' && made.records?.find((r) =>
    r.buildDir)?.buildDir;
  if (dir) {
    const bad = writePlan(order, path.resolve(path.dirname(file), dir));
    if (bad.length) {
      forgetPaid(file, step);
      return fail('failed', bad.join('; '));
    }
  }
>>>>>>> origin/claude/w-fourth-join
  const r = await fileMade(step, made, ctx);
  if (r.ok) passThrough(file, step);
  return r;
}

/** The build's document stays beside the order, under the number its
 * build record will have, so a runner that stopped can still file it. */
function keepBuildDoc(file, doc) {
  const n = 1 + (JSON.parse(fs.readFileSync(file, 'utf8')).records ?? [])
    .filter((r) => r.artifact === 'website-build' && r.buildDir).length;
  const out = path.join(path.dirname(file), 'docs',
    `website-build-${n}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(doc));
}

/** Files what a maker returned, record by record, stopping at the
 * first one the flow refuses. */
export async function fileMade(step, made, ctx) {
  // 5bb: a built folder's plan comes from the order's records, on a first
  // build and on every repair, or the build is refused
  const built = step === 'website-build' && made.records?.find((r) =>
    r.buildDir)?.buildDir;
  const order = built && JSON.parse(fs.readFileSync(ctx.file, 'utf8'));
  // with no design recorded there is no plan to write: the flow's gate
  // says so itself
  if (order && designRich(order)) {
    const bad = writePlan(order,
      path.resolve(path.dirname(ctx.file), built));
    if (bad.length) {
      forgetPaid(ctx.file, step);
      return fail('failed', bad.join('; '));
    }
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bound-'));
  try {
    let n = 0;
    const docFile = made.doc ? path.join(dir, 'doc.json') : null;
    if (docFile) writeAtomic(docFile, JSON.stringify(made.doc));
    if (docFile && step === 'website-build') keepBuildDoc(ctx.file,
      made.doc);
    for (const rec of made.records ?? []) {
      const recFile = path.join(dir, `rec-${n++}.json`);
      writeAtomic(recFile, JSON.stringify(rec));
      // the built site is filed with --doc so the change chat sees it
      // as a website-build document (WL-11)
      const argv = step === 'website-build'
        ? ['build', ctx.file, recFile, ...(docFile ? ['--doc', docFile]
          : [])]
        : ['step', ctx.file, recFile, ...(docFile ? ['--doc', docFile]
          : [])];
      const r = await fileThrough(ctx.flow, argv);
      if (r.refused) {
        // what our own flow refused is asked afresh, whoever filed it
        forgetPaid(ctx.file, step);
        return fail('failed', `${step} was refused by the flow: ${r.lines
          .filter((l) => l.startsWith('REFUSED')).join('; ')
          || 'no reason given'}`);
      }
    }
    return { ok: true, ...(made.doc ? { doc: made.doc } : {}) };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
