// One concept's preview, made and judged (LEDGER 4qf, 4qg, 4qh): the
// generation specialist's seat writes the image prompt, code holds it
// (no Arabic, no "AI", the palette, the signed facts, the limit), Nano
// Banana 3 makes one PNG, and the creative director's seat judges it
// against the reference list and against the concept (tools/floor-gate
// .mjs, kind pictures). A refused prompt is written again once; a
// judge's fail gets one remake with the whole verdict; the second
// refusal or fail holds that concept with its reasons and costs the
// run nothing more (the other concepts go on). Every part that reaches
// a model or the network is passed in (`d`), so a test runs the whole
// loop with fakes.
import fs from 'node:fs';
import path from 'node:path';
import {
  conceptText, promptFaults, promptOf, writerTask,
} from './preview-prompt.mjs';
import { makeImage, noWordmarkReason, wordmarkFor, wordmarkPng }
  from './preview-image.mjs';
import { screensOf } from './preview-screens.mjs';

/** A refused prompt and a judge's fail each get one more try. */
export const REVISIONS = { gate: 1, floor: 1 };
const REF_WORDMARK = 'wordmark of the brand (first image; place it exactly '
  + 'as supplied, never redraw it)';

/** The floor verdict's fall-shorts and unmet marks, in plain words. */
export function plainOf(v) {
  const falls = (v.falls ?? []).map((f) => `it fell short of the reference `
    + `list on ${f.criterion} (ours ${f.ours}, the floor ${f.floor})`);
  const skin = (v.reskin ?? []).map((r) => `it is a re-skin of ${r.url}: `
    + `${r.reason}`);
  const off = (v.matches ?? []).filter((x) => !x.met).map((x) => `it does `
    + `not match its concept on ${x.point}${x.note ? ` (${x.note})` : ''}`);
  const all = [...falls, ...skin, ...off];
  return all.length > 0 ? all : [`the floor gate's outcome was ${
    v.outcome}`];
}

/** The whole verdict as the writer is given it, and what the judge said. */
export function wholeVerdict(v, said) {
  return [`The judge sent the image back (round ${v.round}): ${
    JSON.stringify(v)}`, ...(said ? [`What the judge said:\n${said}`] : [])];
}

/** One prompt, written and held; a refusal is written again once with
 * its faults. { prompt } or { faults }, and the cost of the writing. */
async function writePrompt(c, i, d, k) {
  let fix = k.fix;
  let cost = 0;
  for (let n = 0; n <= REVISIONS.gate; n++) {
    const task = writerTask({ concept: c, shared: i.shared,
      context: i.context, refs: k.labels, limit: i.limit, fix });
    const r = await d.ask({ model: i.model, system: i.system, task });
    cost += r.costUsd ?? 0;
    const prompt = promptOf(r.text);
    k.log.push(`=== round ${k.round}, attempt ${n + 1} ===\n${prompt}\n`);
    const faults = promptFaults({ prompt, concept: c, order: i.order,
      suite: i.suite, m: i.m, limit: i.limit });
    if (faults.length === 0) return { prompt, cost };
    fix = [...k.fix, ...faults];
    k.faults = faults;
  }
  return { faults: k.faults, cost };
}

/** The judge's verdict on the PNG, filed with each round's. */
async function judge(c, i, d, k, png) {
  const out = path.join(i.tmp, `verdict-${c.id}-${k.round}.json`);
  const verdict = await d.floor({ job: i.job, subject: c.id,
    round: k.round, sector: i.sector, ours: [png], concept:
      conceptText(c), out });
  const said = `${out}.answers.txt`;
  const text = fs.existsSync(said) ? fs.readFileSync(said, 'utf8') : '';
  k.verdicts.push({ round: k.round, verdict });
  if (text) fs.appendFileSync(path.join(k.dir, 'verdict.json.answers.txt'),
    `--- round ${k.round}\n${text}`);
  return { verdict, said: text, cost: verdict.costUsd ?? 0 };
}

const rel = (i, p) => `docs/${path.relative(i.docs, p)}`;

/** The record row of one concept: how it stands. */
function rowOf(c, i, k, s) {
  const has = (f) => fs.existsSync(path.join(k.dir, f));
  return { concept: c.id, headline: c.headline,
    ...(s.passed ? { image: rel(i, path.join(k.dir, 'preview.png')) } : {}),
    ...(has('prompt.txt') ? { prompt: rel(i, path.join(k.dir,
      'prompt.txt')) } : {}),
    ...(has('verdict.json') ? { verdict: rel(i, path.join(k.dir,
      'verdict.json')) } : {}),
    outcome: s.passed ? 'passed' : 'held', reasons: s.reasons ?? [],
    rounds: Math.max(1, k.round), costUsd: Number(k.cost.toFixed(4)) };
}

/** Adds a cost to the concept and to the run's shared ledger. The
 * additions are synchronous, so concurrent concepts never lose one. */
function spend(i, k, usd) {
  k.cost += usd;
  if (i.ledger) i.ledger.cost += usd;
}

/** Whether a run cost more than the order's spend rule lets it: the
 * total of all concepts running together, else this concept's own. */
const over = (i, k) => (i.ledger ? i.ledger.cost : k.cost) * 1e6
  > i.limits.maxCostMicros;

/** One round: the prompt, the image, the judge. A result of `pass`,
 * `gate` or `floor` (what failed, with the reasons to write again), or
 * `stop`. */
async function oneRound(c, i, d, k) {
  const w = await writePrompt(c, i, d, k);
  spend(i, k, w.cost);
  fs.writeFileSync(path.join(k.dir, 'prompt.txt'), k.log.join('\n'));
  if (over(i, k)) return { kind: 'stop', plain: ['the run cost more '
    + 'than the order\'s spend rule allows'] };
  if (w.faults) return { kind: 'gate', plain: w.faults };
  const img = await d.image({ prompt: w.prompt, refs: k.refs });
  spend(i, k, img.costUsd ?? 0);
  const png = path.join(k.dir, 'preview.png');
  fs.writeFileSync(png, img.png);
  if (over(i, k)) return { kind: 'stop', plain: ['the run cost more '
    + 'than the order\'s spend rule allows'] };
  const j = await judge(c, i, d, k, png);
  spend(i, k, j.cost);
  fs.writeFileSync(path.join(k.dir, 'verdict.json'), `${JSON.stringify(
    k.verdicts, null, 2)}\n`);
  if (j.verdict.outcome === 'pass') return { kind: 'pass' };
  return { kind: 'floor', plain: plainOf(j.verdict),
    fix: wholeVerdict(j.verdict, j.said) };
}

/** The references of the concept: the wordmark first, then its screens,
 * each with the label the writer is told. */
export async function refsOf(i, d, found) {
  const wm = await wordmarkPng(i.wmFile, d);
  const shots = found.map((s) => ({ label: `screen ${s.id}`,
    bytes: fs.readFileSync(s.file) }));
  return [{ label: 'wordmark', bytes: wm }, ...shots];
}

/** One concept's preview. `i`: the run's facts, `d`: its seams.
 * Returns the concept's row, held with its reasons or passed. */
export async function previewOne(c, i, d) {
  const dir = path.join(i.docs, 'concept-preview', c.id);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of ['prompt.txt', 'verdict.json', 'preview.png',
    'verdict.json.answers.txt']) fs.rmSync(path.join(dir, f), { force: true });
  const k = { dir, round: 0, cost: 0, fix: [], log: [], verdicts: [],
    used: { floor: 0 }, labels: [] };
  const sc = screensOf(c, i.order, i.opts);
  const stop = (reasons) => rowOf(c, i, k, { reasons });
  if (sc.missing.length > 0) return stop([`no file for the screen ${
    sc.missing.join(', ')} in the uploads`]);
  const wmFile = wordmarkFor(c, i);
  if (!wmFile) return stop([noWordmarkReason(c)]);
  k.refs = await refsOf({ ...i, wmFile }, d, sc.found);
  k.labels = [REF_WORDMARK, ...sc.found.map((s) => `the app screen `
    + `${s.id} (place it as supplied)`)];
  for (let n = 0; n < 4; n++) {
    k.round += 1;
    const r = await oneRound(c, i, d, k);
    if (r.kind === 'pass') return rowOf(c, i, k, { passed: true });
    k.reasons = r.plain;
    if (r.kind === 'stop' || k.used.floor >= REVISIONS.floor
      || (r.kind === 'gate')) break;
    k.used.floor += 1;
    k.fix = r.fix;
  }
  return rowOf(c, i, k, { reasons: k.reasons });
}

/** The image seam of a real run: the typed fal path (preview-image). */
export const imageSeam = (d = {}) => (a) => makeImage(a, d);
