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
import { DETAIL, fixOf, plainOf, rowOf, scoreOf }
  from './preview-row.mjs';

export { DETAIL, fixOf, plainOf, scoreOf };
import { alone, bought, declare, gated, gateRow, gateSaidNo, noGateRow, onShown,
  print, refile,
  keptSeat, mayBuy, noSpentRow, owed, paidOf, pendingOf, refusedToo,
  refusedWork, refuseGate, releases, TRIES }
  from './paid-pictures.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { takable } from './talk-seats.mjs';
import { gateAt, keptBefore, mine, printsOf, shown, spentAt, told }
  from './preview-kept.mjs';

/** A refused prompt gets one rewrite; a judge's fail, one remake. */
export const REVISIONS = { gate: 1, floor: TRIES - 1 };
// what the run returns when the owner judges the picture (a result, not
// an actor of an order record)
const JUDGED_BY_OWNER = 'owner';
const REF_WORDMARK = 'wordmark of the brand (first image; place it exactly '
  + 'as supplied, never redraw it)';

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
    const no = k.refused && refusedWork(k.paid, k.refused);
    const r = await k.writer({ work: 'concept-preview',
      model: i.model, system: i.system,
      task: `${guidesText(ENDPOINT)}\n\n${task}${no ? `\n\n${no.text}`
        : ''}`, ...(no ? { files: no.files } : {}) });
    k.planId = r.callId;
    spend(i, k, r.costUsd ?? 0);
    k.calls.writer += 1;
    const h = held(promptOf(r.text), c, i);
    k.log.push(`=== round ${k.round}, attempt ${n + 1} ===\n${h.prompt}\n${
      h.cut ? `(cut by code from ${h.cut[0]} to ${h.cut[1]} characters)\n`
        : ''}`);
    const got = h.faults.length ? h : await reviewed(c, i, d, k,
      { prompt: h.prompt, callId: r.callId, task });
    if (!got.faults?.length) {
      return { prompt: got.prompt, record: got.record };
    }
    fix = [...k.fix, ...got.faults];
    k.faults = got.faults;
  }
  return { faults: k.faults };
}

/** The judge's verdict on the PNG: the one filed with the picture where
 * nothing it was judged on has changed, else asked and filed at once. */
async function judged(c, i, d, k, png, entry, seen) {
  if (entry.judged?.print === k.print && entry.judged.seen === seen) {
    const { verdict, said } = entry.judged;
    const talk = verdict.talk && talkShelf(k.dir).get(verdict.talk.id);
    k.verdicts.push({ round: k.round, verdict });
    return { verdict: talk ? { ...verdict, talk } : verdict, said,
      cost: 0 };
  }
  const got = await judge(c, i, d, k, png);
  if (got.said.trim()) {
    entry.judged = { print: k.print, seen, verdict: got.verdict,
      said: got.said };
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
  const out = pendingOf(k.paid, k.drawn);
  // the record its writer filed is this process's to file again
  if (out) refile(out);
  const w = out ? { prompt: out.prompt, planId: out.planId }
    : await writePrompt(c, i, d, k);
  filePrompts(k);
  if (w.faults) {
    k.writer.drop();
    refuseGate(k.paid, k.drawn, w.faults);
    return { kind: 'gate', plain: w.faults };
  }
  const img = await bought(k.paid, { drawn: k.drawn, prompt: w.prompt,
    forced: k.forced, talks: k.talks(), name: (n) => `make-${n}.png`,
    keep: { planId: k.planId, record: w.record } }, (take) => d.image({
    prompt: take.prompt, refs: k.refs, planId: take.planId,
    // for the paid door and its rows: words a person knows
    place: `website preview, concept ${c.id}, take ${take.to
      .replace(/\D/g, '')}`,
    work: `preview/${i.order.orderId}/${c.id}/${take.to}` }));
  noGateRow(gateAt(c, i, k));
  k.calls.image += 1;
  spend(i, k, img.costUsd ?? 0);
  return shown(k, img.entry);
}

/** One round: the prompt, the image, the judge. A result of `pass`,
 * `gate` or `floor` (what failed, with the reasons to write again). */
async function oneRound(c, i, d, k) {
  const m = await make(c, i, d, k);
  if (!m.png) return m;
  if (ownerJudges(i.order)) return { kind: JUDGED_BY_OWNER };
  const j = await onShown(m.png,
    (bytes) => judged(c, i, d, k, m.png, m.entry, print(bytes)));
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
  // ruled: the next picture, if any, is made to the ruling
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

/** The rounds of one concept: until a pass, a gate hold or the last
 * paid make. Returns the row. */
async function rounds(c, i, d, k) {
  for (;;) {
    const had = mine(k).filter((p) => p.file)[k.round];
    if (!had && !pendingOf(k.paid, k.drawn)) {
      const no = gated(k.paid, k.drawn, k.talks());
      if (no) k.reasons = [...k.reasons ?? [], ...no];
      if (no || !mayBuy(k.paid, k.drawn, k.talks())) break;
    }
    k.round += 1;
    const r = await oneRound(c, i, d, k);
    if (r.kind === 'pass') return keptRow(c, i, k, { passed: true });
    if (r.kind === 'owner') return keptRow(c, i, k, { owner: true });
    k.reasons = r.plain;
    if (r.kind === 'stuck') {
      noSpentRow(spentAt(c, i, k));
      return rowOf(c, i, k, { reasons: r.plain });
    }
    if (r.kind === 'gate') break;
    k.fix = r.fix;
    if (r.kind === 'ruled') {
      // the ruling starts one new picture where a paid try is left, and
      // pictures on file the talk has not judged are still looked at, and
      // a take counted but not in hand is still collected
      if (!mayBuy(k.paid, k.drawn, k.talks()) && !pendingOf(k.paid, k.drawn)
        && !mine(k).filter((p) => p.file)[k.round]) {
        k.ruled = true;
        break;
      }
      k.forced = owed(k.paid, k.talks());
      k.refused = mine(k).filter((p) => p.file)[k.round - 1];
    }
  }
  const ruled = await k.talk.giveUp();
  const why = await k.talk.unended();
  const reasons = [...k.reasons ?? [], ...ruled ? [`ruled: ${ruled}`,
    'no paid try is left, so no new picture was made'] : [],
    ...why ? [why] : []];
  if (!reasons.length) reasons.push('its paid pictures are spent');
  if (why) noSpentRow(spentAt(c, i, k));
  else told(c, i, k, reasons);
  return rowOf(c, i, k, { reasons });
}

/** A passed row, filed with the print it passed under. */
function keptRow(c, i, k, how) {
  const row = rowOf(c, i, k, how);
  const last = mine(k).filter((p) => p.file)[k.round - 1];
  k.paid.kept = { print: k.print, file: last.file, row };
  noSpentRow(spentAt(c, i, k));
  // a release still open ends with the pass
  if (owed(k.paid, k.talks())) k.paid.taken = (k.paid.taken ?? 0) + 1;
  k.paid.save();
  return row;
}

/** One concept's preview. `i`: the run's facts, `d`: its seams.
 * Returns the concept's row, held with its reasons or passed. A crash
 * holds the concept and keeps what its paid calls cost. */
export async function previewOne(c, i0, d) {
  const i = { ...i0, pf: i0.pf ?? previewFactsOf(i0.order, i0.suite) };
  const dir = path.join(i.docs, 'concept-preview', c.id);
  fs.mkdirSync(dir, { recursive: true });
  return alone(dir, c.id, () => worked(c, i, d, dir), (why) => ({
    concept: c.id, headline: c.headline, outcome: 'held', rounds: 1,
    costUsd: 0, reasons: [why] }));
}

/** The concept's run, while it is this run's alone. */
async function worked(c, i, d, dir) {
  const k = { dir, concept: c.id, round: 0, cost: 0,
    fix: ownerFixOf(i.before, c.id),
    log: [], verdicts: [],
    labels: [], calls: { writer: 0, image: 0, judge: 0 } };
  k.paid = paidOf(dir, c.id);
  const talkFiles = () => fs.readdirSync(dir)
    .filter((f) => /^talks?\b.*\.json$|^talk-.*\.json$/.test(f))
    .map((f) => path.join(dir, f));
  k.talks = talkFiles;
  k.writer = keptSeat(() => path.join(dir, 'answers',
    `make-${k.paid.pictures.length + 1}`), d.ask);
  const said = keptSeat(() => path.join(dir, 'answers',
    `talk-${releases(talkFiles())}`), d.talkAsk ?? d.ask, takable);
  k.talk = previewTalk({ dir, job: i.job, concept: c.id,
    refused: () => {
      const last = k.drawn && mine(k).filter((p) => p.file).at(-1);
      return last && refusedWork(k.paid, last);
    }, note: () => refusedToo(k.paid),
    room: () =>
      !!k.drawn && mayBuy(k.paid, k.drawn, k.talks()), orderFile: i.orderFile,
    root: i.jobsRoot, ask: async (q) => {
      const r = await said(q);
      spend(i, k, r.costUsd ?? 0);
      return r;
    } });
  const stop = (reasons) => rowOf(c, i, k, { reasons });
  // asked before anything is cleared or bought: a held concept keeps the
  // work its talk is about
  const why = await k.talk.holds();
  if (why) {
    noSpentRow(spentAt(c, i, k));
    return stop([why]);
  }
  const sc = screensOf(c, i.order, i.opts);
  if (sc.missing.length > 0) return stop([`no file for the screen ${
    sc.missing.join(', ')} in the uploads`]);
  const wmFile = wordmarkFor(c, i);
  if (!wmFile) return stop([noWordmarkReason(c)]);
  k.labels = [REF_WORDMARK, ...sc.found.map((s) => `the app screen `
    + `${s.id} (place it as supplied)`)];
  try {
    k.refs = await refsOf({ ...i, wmFile }, d, sc.found);
    Object.assign(k, printsOf(c, i, k, conceptText(c),
      guidesText(ENDPOINT)));
    declare(k.paid, k.change, talkFiles());
    const before = keptBefore(k, DETAIL);
    if (before) {
      // a run that died after the pass left its row: closed here
      await k.talk.unended();
      noSpentRow(spentAt(c, i, k));
      noGateRow(gateAt(c, i, k));
      return before;
    }
    for (const f of ['prompt.txt', 'verdict.json', 'preview.png', 'best.png',
      'loop.json', 'verdict.json.answers.txt']) {
      fs.rmSync(path.join(dir, f), { force: true });
    }
    delete k.paid.kept;
    return await rounds(c, i, d, k);
  } catch (e) {
    const reasons = [`the call failed: ${String(e.message)}`];
    if (gateSaidNo(e)) gateRow(gateAt(c, i, k), e);
    else if (k.drawn) told(c, i, k, reasons);
    return stop(reasons);
  }
}

/** The image seam of a real run: the typed fal path (preview-image). */
export const imageSeam = (d = {}) => (a) => makeImage(a, d);
