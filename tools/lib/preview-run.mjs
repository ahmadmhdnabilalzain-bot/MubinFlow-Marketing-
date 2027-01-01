// One concept's preview, made and judged: the generation specialist's
// seat writes the image prompt, code holds it (no Arabic, no "AI", the
// palette, the signed facts, the limit), Nano Banana 3 makes one PNG,
// and the creative director's seat judges it against the reference list
// and against the concept (tools/floor-gate.mjs, kind pictures).
// A prompt over the length is trimmed by code, never sent back; any
// other refused prompt is written again once. A judge's fail is
// remade once, the writer told only the two worst falls in plain
// words. Two paid pictures ever, one more per person's own release
// (paid-pictures.mjs); a passed one is kept by the print of all it was
// made from and judged on. The last fail holds that concept with its
// reasons and the run
// goes on with the others. No money figure stops a run (4ys): at three
// times its estimate the team is told once, and the run goes on; the
// bounded remakes are what end a loop. A concept that crashes keeps the
// cost it already had. Every part that reaches a
// model or the network is passed in (`d`), so a test runs the whole
// loop with fakes.
import { writeAtomic } from './atomic-write.mjs';
import { held as talkHeld } from './talk-ruling.mjs';
import { owedYes, passes } from './talk-state.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { conceptText } from './preview-prompt.mjs';
import { previewFactsOf } from './preview-facts.mjs';
import { ownerFixOf, ownerJudges } from './judge-by.mjs';
import { ENDPOINT, makeImage, noWordmarkReason, wordmarkFor, wordmarkPng }
  from './preview-image.mjs';
import { guidesText } from './prompt-write.mjs';
import { screensOf } from './preview-screens.mjs';
import { previewTalk } from './preview-talk.mjs';
import { DETAIL, fixOf, plainOf, rowOf, scoreOf }
  from './preview-row.mjs';

export { DETAIL, fixOf, plainOf, scoreOf };
import { alone, bought, declare, gated, gateRow, gateSaidNo, noGateRow,
  onShown, print, refile, keptSeat, mayBuy, noSpentRow, owed, paidOf,
  pendingOf, refusedToo, refusedWork, refuseGate, releases }
  from './paid-pictures.mjs';
import { takable } from './talk-seats.mjs';
import { gateAt, keptBefore, mine, printsOf, shown, spentAt, told }
  from './preview-kept.mjs';
import { judged, REVISIONS, spend, writePrompt }
  from './preview-write.mjs';

export { REVISIONS };

// what the run returns when the owner judges the picture (a result, not
// an actor of an order record)
const JUDGED_BY_OWNER = 'owner';
const REF_WORDMARK = 'wordmark of the brand (first image; place it exactly '
  + 'as supplied, never redraw it)';

/** Keeps the best image so far (the nearest to a pass) beside the last. */
function keepBest(k, png, verdict) {
  const score = scoreOf(verdict);
  if (k.best && k.best.score >= score) return;
  writeAtomic(path.join(k.dir, 'best.png'), fs.readFileSync(png));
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
    refuseGate(k.paid, k.drawn, w.faults, k.talks());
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
  writeAtomic(path.join(k.dir, 'verdict.json'), `${JSON.stringify(
    k.verdicts, null, 2)}\n`);
  const passed = passes(j.verdict);
  // a held floor talk has its row: no further picture, and no pass
  const t = j.verdict.talk;
  if (t && (talkHeld(t) || owedYes(t)
    || (j.verdict.outcome === 'pass' && !passed))) {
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
  else await told(c, i, k, reasons);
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
    else if (k.drawn) await told(c, i, k, reasons);
    return stop(reasons);
  }
}

/** The image seam of a real run: the typed fal path (preview-image). */
export const imageSeam = (d = {}) => (a) => makeImage(a, d);
