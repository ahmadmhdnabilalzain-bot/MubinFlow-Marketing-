// One concept's preview, made and judged: the generation specialist's
// seat writes the image prompt, code holds it (no Arabic, no "AI", the
// palette, the signed facts, the limit), Nano Banana 3 makes one PNG,
// and the creative director's seat judges it against the reference list
// and against the concept (tools/floor-gate.mjs, kind pictures).
// A prompt over the length is trimmed by code, never sent back; any
// other refused prompt is written again once. A judge's fail is
// remade once, the writer told only the two worst falls in plain
// words. Two paid pictures ever, one more per express release
// (paid-pictures.mjs); a passed one is kept by the print of all it was
// made from and judged on. The last fail holds that concept with its
// reasons and the run
// goes on with the others. No money figure stops a run (4ys): at three
// times its estimate the team is told once, and the run goes on; the
// bounded remakes are what end a loop. A concept that crashes keeps the
// cost it already had. Every part that reaches a
// model or the network is passed in (`d`), so a test runs the whole
// loop with fakes.
import { held as talkHeld } from './talk-ruling.mjs';
import { passes } from './talk-state.mjs';
import { recordMade } from './picture-record.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  conceptText, promptFaults, promptOf, targetOf, writerTask,
} from './preview-prompt.mjs';
import { isLength, leftOut, trimPrompt } from './preview-trim.mjs';
import { previewFactsOf } from './preview-facts.mjs';
import { ownerFixOf, ownerJudges } from './judge-by.mjs';
import { ENDPOINT, makeImage, noWordmarkReason, wordmarkFor, wordmarkPng }
  from './preview-image.mjs';
import { guidesText, secondReading } from './prompt-write.mjs';
import { screensOf } from './preview-screens.mjs';
import { previewTalk } from './preview-talk.mjs';
import { allowed, bought, keptSeat, mineOf, paidOf, print, releases,
  spentRow, takable, TRIES } from './paid-pictures.mjs';
import { talkShelf } from './talk-shelf.mjs';

/** A refused prompt gets one rewrite; a judge's fail, one remake. */
export const REVISIONS = { gate: 1, floor: TRIES - 1 };
/** What each row cost to learn: its calls and its best image. */
export const DETAIL = new WeakMap();
// what the run returns when the owner judges the picture (a result, not
// an actor of an order record)
const JUDGED_BY_OWNER = 'owner';
const REF_WORDMARK = 'wordmark of the brand (first image; place it exactly '
  + 'as supplied, never redraw it)';

/** The floor verdict's fall-shorts and unmet marks, in plain words,
 * the biggest fall first. */
export function plainOf(v) {
  const gap = (f) => (f.floor ?? 0) - (f.ours ?? 0);
  const falls = [...(v.falls ?? [])].sort((a, b) => gap(b) - gap(a))
    .map((f) => `it fell short of the reference list on ${f.criterion} `
      + `(ours ${f.ours}, the floor ${f.floor})`);
  const skin = (v.reskin ?? []).map((r) => `it is a re-skin of ${r.url}: `
    + `${r.reason}`);
  const off = (v.matches ?? []).filter((x) => !x.met).map((x) => `it does `
    + `not match its concept on ${x.point}${x.note ? ` (${x.note})` : ''}`);
  const all = [...falls, ...skin, ...off];
  return all.length > 0 ? all : [`the floor gate's outcome was ${
    v.outcome}`];
}

/** What the writer is told after a fail: every reason, in plain words
 * (never the verdict's own JSON). */
export const fixOf = (v) => plainOf(v).map((x) => `The last `
  + `image went back: ${x}.`);

/** How near a verdict is to passing: 100 is a pass. */
export function scoreOf(v) {
  if (v.outcome === 'pass') return 100;
  const gaps = (v.falls ?? []).reduce((a, f) => a + Math.max(0,
    (f.floor ?? 0) - (f.ours ?? 0)), 0);
  const off = (v.matches ?? []).filter((x) => !x.met).length;
  return Math.max(0, 100 - 5 * gaps - 20 * (v.reskin ?? []).length
    - 10 * off);
}

/** The prompt held to the order: a length fault is cut by code, so it
 * never costs a round; its other faults stand. */
function held(prompt, c, i) {
  const check = (p) => promptFaults({ prompt: p, concept: c,
    order: i.order, suite: i.suite, m: i.m, limit: i.limit });
  const faults = check(prompt);
  if (!faults.some(isLength)) return { prompt, faults };
  const cut = trimPrompt(prompt, c, targetOf(i.limit));
  const after = check(cut);
  return after.some(isLength) ? { prompt, faults }
    : { prompt: cut, faults: after, cut: [prompt.length, cut.length],
      leftOut: leftOut(prompt, cut) };
}

/** The held draft, read a second time against the maker's pages (4ty);
 * only the words that pass are filed for payment (5bq). */
async function reviewed(c, i, d, k, draft) {
  const got = await secondReading({ maker: ENDPOINT, prompt: draft.prompt,
    writerCallId: draft.callId, brief: draft.task, system: i.system,
    ask: (q) => k.writer({ model: i.model, ...q }),
    hold: (p) => held(p, c, i).faults });
  spend(i, k, got.costUsd);
  if (got.prompt) {
    k.log.push(`--- after the second reading ---\n${got.prompt}\n`);
  }
  return got;
}

/** One prompt, written, held and read again; a refusal is written again
 * once with its faults. { prompt } or { faults }; each cost is spent. */
async function writePrompt(c, i, d, k) {
  let fix = k.fix;
  for (let n = 0; n <= REVISIONS.gate; n++) {
    const task = writerTask({ concept: c, shared: i.shared, pf: i.pf,
      context: i.context, refs: k.labels, limit: i.limit, fix });
    const r = await k.writer({ work: 'concept-preview',
      model: i.model, system: i.system,
      task: `${guidesText(ENDPOINT)}\n\n${task}` });
    k.planId = r.callId;
    spend(i, k, r.costUsd ?? 0);
    k.calls.writer += 1;
    const h = held(promptOf(r.text), c, i);
    k.log.push(`=== round ${k.round}, attempt ${n + 1} ===\n${h.prompt}\n${
      h.cut ? `(cut by code from ${h.cut[0]} to ${h.cut[1]} characters)\n`
        : ''}`);
    const got = h.faults.length ? h : await reviewed(c, i, d, k,
      { prompt: h.prompt, callId: r.callId, task });
    if (!got.faults?.length) return { prompt: got.prompt };
    fix = [...k.fix, ...got.faults];
    k.faults = got.faults;
  }
  return { faults: k.faults };
}

/** The judge's verdict on the PNG: the one filed with the picture where
 * nothing it was judged on has changed, else asked and filed at once. */
async function judged(c, i, d, k, png, entry) {
  if (entry.judged?.print === k.print) {
    const { verdict, said } = entry.judged;
    const talk = verdict.talk && talkShelf(k.dir).get(verdict.talk.id);
    k.verdicts.push({ round: k.round, verdict });
    return { verdict: talk ? { ...verdict, talk } : verdict, said,
      cost: 0 };
  }
  const got = await judge(c, i, d, k, png);
  if (got.said.trim()) {
    entry.judged = { print: k.print, verdict: got.verdict, said: got.said };
    k.paid.save();
  }
  return got;
}

/** The judge's verdict on the PNG, filed with each round's. */
async function judge(c, i, d, k, png) {
  // kept with the concept: the floor talk and a held verdict live here
  const out = path.join(k.dir, `floor-${k.round}.json`);
  fs.rmSync(`${out}.answers.txt`, { force: true });
  const verdict = await d.floor({ job: i.job, subject: c.id,
    round: k.round, sector: i.sector, ours: [png], concept:
      conceptText(c), out });
  const said = `${out}.answers.txt`;
  const text = fs.existsSync(said) ? fs.readFileSync(said, 'utf8') : '';
  k.verdicts.push({ round: k.round, verdict });
  k.calls.judge += 1;
  if (text) fs.appendFileSync(path.join(k.dir, 'verdict.json.answers.txt'),
    `--- round ${k.round}\n${text}`);
  return { verdict, said: text, cost: verdict.costUsd ?? 0 };
}

const rel = (i, p) => `docs/${path.relative(i.docs, p)}`;

/** The loop record of one concept's preview (4ty): its rounds are the
 * steps repeated, the writer is the draft, the creative director's
 * judge the review (held under 4ts), the rewrite with the verdict's
 * reasons the adjust, the passed picture the final. */
function loopOf(c, i, k, s) {
  const png = path.join(k.dir, 'preview.png');
  const seen = k.verdicts.length > 0;
  const step = (name, status) => ({ name, status });
  return { version: 1, job: `${i.job}:${c.id}`, kind: 'picture',
    service: 'website', pool: { segments: i.pool ?? [] },
    steps: [step('pool', 'done'), step('draft', k.calls.writer || seen
      ? 'done' : 'held'), step('review', seen ? 'done' : 'held'),
    step('adjust', k.round > 1 ? 'done' : seen ? 'none-needed'
      : 'held'), step('final', s.passed ? 'done' : 'held')],
    draftModel: i.model, reviewModel: 'creative-director',
    adjustments: k.verdicts.slice(0, -1).map((v) => ({ what: 'rewrite the '
      + 'prompt', where: `round ${v.round}`, rule: 'the verdict',
      outcome: 'applied' })),
    status: s.passed ? 'final' : 'held',
    ...(s.passed && fs.existsSync(png) ? { finalHash: crypto
      .createHash('sha256').update(fs.readFileSync(png)).digest('hex') }
      : {}) };
}

/** The record row of one concept: how it stands. */
function rowOf(c, i, k, s) {
  const has = (f) => fs.existsSync(path.join(k.dir, f));
  const row = { concept: c.id, headline: c.headline,
    ...(s.passed || s.owner ? { image: rel(i, path.join(k.dir,
      'preview.png')) } : {}),
    ...(has('prompt.txt') ? { prompt: rel(i, path.join(k.dir,
      'prompt.txt')) } : {}),
    ...(has('verdict.json') ? { verdict: rel(i, path.join(k.dir,
      'verdict.json')) } : {}),
    ...(s.owner ? { hardChecks: HARD } : {}),
    outcome: s.passed ? 'passed' : s.owner ? 'awaiting-owner' : 'held',
    reasons: s.reasons ?? [],
    rounds: Math.max(1, k.round), costUsd: Number(k.cost.toFixed(4)) };
  const best = k.best && !s.passed ? { image: rel(i, path.join(k.dir,
    k.best.file)), score: k.best.score, round: k.best.round } : undefined;
  fs.writeFileSync(path.join(k.dir, 'loop.json'), JSON.stringify(
    loopOf(c, i, k, s), null, 1));
  DETAIL.set(row, { calls: k.calls, best });
  return row;
}

/** Adds a cost to the concept and to the run's shared ledger. The
 * additions are synchronous, so concurrent concepts never lose one. */
function spend(i, k, usd) {
  k.cost += usd;
  if (i.ledger) i.ledger.cost += usd;
  noticeOver(i, k);
}

/** At three times the run's estimate, one plain notice to the team:
 * the cost so far, the estimate and what is running. Nothing stops. */
function noticeOver(i, k) {
  const run = i.ledger ?? k;
  const spent = i.ledger ? i.ledger.cost : k.cost;
  if (run.told || !i.noticeMicros || spent * 1e6 < i.noticeMicros) return;
  run.told = true;
  const line = `NOTICE to the team: concept-preview of job ${i.job} has cost `
    + `USD ${spent.toFixed(2)} so far, three times or more its estimate `
    + `of USD ${(i.noticeMicros / 3e6).toFixed(2)}. Running: concept `
    + `${k.concept}, round ${k.round}. The run goes on.`;
  console.warn(line);
  fs.mkdirSync(i.docs, { recursive: true });
  fs.appendFileSync(path.join(i.docs, 'team-notice.txt'), `${line}\n`);
}

/** Keeps the best image so far (the nearest to a pass) beside the last. */
function keepBest(k, png, verdict) {
  const score = scoreOf(verdict);
  if (k.best && k.best.score >= score) return;
  fs.copyFileSync(png, path.join(k.dir, 'best.png'));
  k.best = { score, round: k.round, file: 'best.png' };
}

/** The pictures of this concept as it is now, lost ones among them. */
const mine = (k) => mineOf(k.paid, k.identity);

/** A filed picture as the round's own, with the record of who made it. */
function shown(k, entry) {
  const png = path.join(k.dir, 'preview.png');
  fs.copyFileSync(path.join(k.dir, entry.file), png);
  recordMade(png, entry);
  return { png, prompt: entry.prompt, entry };
}

const filePrompts = (k) => fs.writeFileSync(path.join(k.dir, 'prompt.txt'),
  k.log.join('\n'));

/** The writer's and the image's calls of a round; a gate result, else
 * { png }. A picture already paid for is used and nothing is bought. */
async function make(c, i, d, k) {
  const had = mine(k).filter((p) => p.file)[k.round - 1];
  if (had) {
    k.log.push(`=== round ${k.round}, paid before ===\n${had.prompt}\n`);
    filePrompts(k);
    return { ...shown(k, had), had: true };
  }
  const w = await writePrompt(c, i, d, k);
  filePrompts(k);
  if (w.faults) {
    k.writer.drop();
    return { kind: 'gate', plain: w.faults };
  }
  const img = await bought(k.paid, { identity: k.identity, prompt: w.prompt,
    limit: k.limit(), name: (n) => `make-${n}.png` }, () => d.image({
    prompt: w.prompt, refs: k.refs, planId: k.planId }));
  k.calls.image += 1;
  spend(i, k, img.costUsd ?? 0);
  return shown(k, img.entry);
}

/** Under judgeBy owner the round ends at the picture: no judge seat, no
 * floor judge is called (LEDGER 4xe). */
const HARD = ['prompt gate: no Arabic letters, no "AI" word, no claim, '
  + 'palette named, signed-brief facts held, length within the limit: '
  + 'no fault'];

/** One round: the prompt, the image, the judge. A result of `pass`,
 * `gate` or `floor` (what failed, with the reasons to write again). */
async function oneRound(c, i, d, k) {
  const m = await make(c, i, d, k);
  if (!m.png) return m;
  if (ownerJudges(i.order)) return { kind: JUDGED_BY_OWNER };
  const j = await judged(c, i, d, k, m.png, m.entry);
  spend(i, k, j.cost);
  // the talk's turn is the judge's own reply: code never speaks for it
  if (!j.said.trim()) {
    throw new Error(`preview ${c.id}: the judge gave no words of its own`);
  }
  fs.writeFileSync(path.join(k.dir, 'verdict.json'), `${JSON.stringify(
    k.verdicts, null, 2)}\n`);
  const passed = passes(j.verdict);
  // a held floor talk has its row: no further picture, and no pass
  const t = j.verdict.talk;
  if (t && (talkHeld(t) || (j.verdict.outcome === 'pass' && !passed))) {
    keepBest(k, m.png, j.verdict);
    return { kind: 'stuck', plain: [...plainOf(j.verdict),
      'held: the talk with the maker is not settled'] };
  }
  const ruling = await k.talk.heard({ bytes: fs.readFileSync(m.png),
    round: k.round,
    passed, plain: passed ? [] : plainOf(j.verdict), prompt: m.prompt,
    judged: j.said });
  const why = await k.talk.unended();
  if (why) {
    keepBest(k, m.png, j.verdict);
    return { kind: 'stuck', plain: [...plainOf(j.verdict), why] };
  }
  if (passed) return { kind: 'pass' };
  keepBest(k, m.png, j.verdict);
  // a ruled concept buys no further picture
  if (ruling) {
    return { kind: 'ruled', had: m.had, plain: [...plainOf(j.verdict),
      `ruled: ${ruling}`], fix: [`Ruling to follow: ${ruling}`,
      ...fixOf(j.verdict)] };
  }
  return { kind: 'floor', plain: plainOf(j.verdict),
    fix: fixOf(j.verdict) };
}

/** The references of the concept: the wordmark first, then its screens,
 * each with the label the writer is told. */
export async function refsOf(i, d, found) {
  const wm = await wordmarkPng(i.wmFile, d);
  const shots = found.map((s) => ({ label: `screen ${s.id}`,
    bytes: fs.readFileSync(s.file) }));
  return [{ label: 'wordmark', bytes: wm }, ...shots];
}

/** A replayed picture that was ruled against, where a person's release
 * has given one more make. */
const released = (r, k) => r.had && k.limit() > TRIES
  && mine(k).length < k.limit();

/** The rounds of one concept: until a pass, a gate hold or the last
 * paid make. Returns the row. */
async function rounds(c, i, d, k) {
  for (;;) {
    const had = mine(k).filter((p) => p.file)[k.round];
    if (!had && mine(k).length >= k.limit()) break;
    k.round += 1;
    const r = await oneRound(c, i, d, k);
    if (r.kind === 'pass') return keptRow(c, i, k, { passed: true });
    if (r.kind === 'owner') return keptRow(c, i, k, { owner: true });
    k.reasons = r.plain;
    if (r.kind === 'stuck') return rowOf(c, i, k, { reasons: r.plain });
    if (r.kind === 'gate') break;
    k.fix = r.fix;
    if (r.kind === 'ruled' && !released(r, k)) {
      k.ruled = true;
      break;
    }
  }
  const ruled = await k.talk.giveUp();
  const why = await k.talk.unended();
  const reasons = [...k.reasons ?? [], ...ruled ? [`ruled: ${ruled}`] : [],
    ...why ? [why] : []];
  if (!reasons.length) reasons.push('its paid pictures are spent');
  if (!why) told(c, i, k, reasons);
  return rowOf(c, i, k, { reasons });
}

/** Held with no make left to buy: the Account Manager's one row. */
function told(c, i, k, reasons) {
  if (!k.ruled && mine(k).length < k.limit()) return;
  spentRow({ root: i.jobsRoot ?? process.env.MF_JOBS_ROOT, job: i.job,
    dir: k.dir, ledger: k.paid.file,
    matter: `preview-makes:${i.job}/preview-${c.id}`,
    why: `the preview of concept ${c.id} is held, no paid picture is left: ${
      reasons.join('; ')}` });
}

/** A passed row, filed with the print it passed under. */
function keptRow(c, i, k, how) {
  const row = rowOf(c, i, k, how);
  const last = mine(k).filter((p) => p.file)[k.round - 1];
  k.paid.kept = { print: k.print, file: last.file, row };
  k.paid.save();
  return row;
}

/** The row of a concept passed before, where nothing it was made from or
 * judged on has changed: no call, no cost. */
function keptBefore(k) {
  const kept = k.paid.kept;
  if (kept?.print !== k.print
    || !fs.existsSync(path.join(k.dir, kept.file))) return undefined;
  shown(k, mine(k).find((p) => p.file === kept.file));
  const row = { ...kept.row, costUsd: 0 };
  DETAIL.set(row, { calls: k.calls });
  return row;
}

/** What a picture is made from (`identity`: its paid makes count under
 * it) and, with that, all it is judged on (`print`). */
function printsOf(c, i, k) {
  const identity = print(i.order.orderId, c, ENDPOINT, i.model, k.fix,
    k.labels, k.refs);
  return { identity, print: print(identity, i.system, i.shared, i.context,
    i.pf, i.suite, i.limit, i.sector, i.judge, i.order.judgeBy,
    guidesText(ENDPOINT)) };
}

/** One concept's preview. `i`: the run's facts, `d`: its seams.
 * Returns the concept's row, held with its reasons or passed. A crash
 * holds the concept and keeps what its paid calls cost. */
export async function previewOne(c, i0, d) {
  const i = { ...i0, pf: i0.pf ?? previewFactsOf(i0.order, i0.suite) };
  const dir = path.join(i.docs, 'concept-preview', c.id);
  fs.mkdirSync(dir, { recursive: true });
  const k = { dir, concept: c.id, round: 0, cost: 0,
    fix: ownerFixOf(i.before, c.id),
    log: [], verdicts: [],
    labels: [], calls: { writer: 0, image: 0, judge: 0 } };
  k.paid = paidOf(dir, c.id);
  const talkFiles = () => fs.readdirSync(dir)
    .filter((f) => /^talks?\b.*\.json$|^talk-.*\.json$/.test(f))
    .map((f) => path.join(dir, f));
  k.limit = () => allowed(k.paid, talkFiles());
  k.writer = keptSeat(() => path.join(dir, 'answers',
    `make-${k.paid.pictures.length + 1}`), d.ask);
  const said = keptSeat(() => path.join(dir, 'answers',
    `talk-${releases(talkFiles())}`), d.talkAsk ?? d.ask, takable);
  k.talk = previewTalk({ dir, job: i.job, concept: c.id,
    orderFile: i.orderFile, root: i.jobsRoot, ask: async (q) => {
      const r = await said(q);
      spend(i, k, r.costUsd ?? 0);
      return r;
    } });
  const stop = (reasons) => rowOf(c, i, k, { reasons });
  // asked before anything is cleared or bought: a held concept keeps the
  // work its talk is about
  const why = await k.talk.holds();
  if (why) return stop([why]);
  const sc = screensOf(c, i.order, i.opts);
  if (sc.missing.length > 0) return stop([`no file for the screen ${
    sc.missing.join(', ')} in the uploads`]);
  const wmFile = wordmarkFor(c, i);
  if (!wmFile) return stop([noWordmarkReason(c)]);
  k.labels = [REF_WORDMARK, ...sc.found.map((s) => `the app screen `
    + `${s.id} (place it as supplied)`)];
  try {
    k.refs = await refsOf({ ...i, wmFile }, d, sc.found);
    Object.assign(k, printsOf(c, i, k));
    const before = keptBefore(k);
    if (before) return before;
    for (const f of ['prompt.txt', 'verdict.json', 'preview.png', 'best.png',
      'loop.json', 'verdict.json.answers.txt']) {
      fs.rmSync(path.join(dir, f), { force: true });
    }
    delete k.paid.kept;
    return await rounds(c, i, d, k);
  } catch (e) {
    const reasons = [`the call failed: ${String(e.message)}`];
    if (k.identity) told(c, i, k, reasons);
    return stop(reasons);
  }
}

/** The image seam of a real run: the typed fal path (preview-image). */
export const imageSeam = (d = {}) => (a) => makeImage(a, d);
