// The judge of a made picture step of a client order (LEDGER 4kp, 4ld):
// the creative director's seat reviews the made files, and only an
// approved review of that same version is filed as the sign-off, by the
// flow's own `step`. While judging (4oj) or the review step (4ua) is
// held nothing is asked and nothing is signed: the step waits and says
// why.
import { signedNow } from './hand-over-round.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { documentMark, standing, trailOf }
  from './approval-gate.mjs';
import { movedUnderAsk, movedWhy } from './handed-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
<<<<<<< HEAD
import { bodyOf, declared, modelOf, readRecord, systemText, writeRecord,
  writeReview } from '../media-review.mjs';
import { findingsOf, FINDINGS_NOTE } from './may-lift.mjs';
||||||| merged common ancestors
import { reviewFile, systemText } from '../media-review.mjs';
=======
import { buildSystem, reviewFile } from '../media-review.mjs';
>>>>>>> origin/claude/w-fourth-join
import { stampTalk } from './media-talk.mjs';
import { docsDir, readOrder } from './card-record.mjs';
import { openRows } from './held-rows.mjs';
import { filmWatchHeld, FilmWatchHeld } from './film-watch-hold.mjs';
import { MODEL } from './concept-bench.mjs';
import { refusedBy, unsignedResult } from './flow-step.mjs';
import { loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { isFilmName } from './motion-crops.mjs';
import { describeFilm, MOTION_ROLE, MOTION_USE } from './motion-gemini.mjs';
import { hashOf, noteProblems, readNote } from './motion-notes.mjs';
import { JUDGED_STEPS } from './judge-seat.mjs';
import { unlisted } from './judged-runs.mjs';
import { currentScope, judgingHeld } from './judging-hold.mjs';
import { verdictOf } from './make-rules.mjs';
import { fileGone, makeLeft, remake, roundOf }
  from './picture-remake.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { refusedMatter } from './picture-client.mjs';
import { TASTE_IS, tasteOf } from './taste-class.mjs';
import { byRuling, freeByPhoto, holdPicture, notMet, reviewTalk, talkId,
  talksOf } from './picture-talk.mjs';
import { spokeOf, wasRuled } from './talk-seats.mjs';
import { goesOn } from './talk-state.mjs';
import { markOf, uae } from './make-util.mjs';
import { withUsage } from './usage.mjs';
<<<<<<< HEAD
import { directorSignOff } from './visual-flow-records.mjs';
import { conceptOf } from './website-makers.mjs';
||||||| merged common ancestors
import { directorSignOff } from './visual-flow-make.mjs';
import { conceptOf } from './website-makers.mjs';
=======
import { directorSignOff } from './visual-flow-make.mjs';
import { JudgeBasisMissing, judgeBasis } from './judge-basis.mjs';
>>>>>>> origin/claude/w-fourth-join

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:picture-person', 'judge:picture-place'];

const SIGNER = 'creative-director';
const wait = (step, why) => ({ ok: false, code: 'not-connected',
  message: `${step}: ${why}` });

/** Why the owner's holds keep the seat silent, or null. A judgement
 * that signs is both a judging run (4oj) and the review step (4ua). */
export function heldWhy(judging = judgingHeld(), cfg = loopConfig(),
  off = null) {
  const why = [judging && 'judging is held by the owner (4oj)',
    reviewHeld(cfg) && 'the review step is held by the owner (4ua)', off]
    .filter(Boolean);
  return why.length ? why.join('; ') : null;
}

const bytesOf = (made) => made.files.map((f) =>
  fs.readFileSync(path.resolve(f)));

/** The version judged: the bytes of the files the make record names. */
export function versionOf(made, bytes = bytesOf(made)) {
  const h = crypto.createHash('sha256');
  for (const b of bytes) h.update(b);
  return h.digest('hex');
}

/** The files against what the seat was handed, counted on the order. */
function movedSince(file, step, { id, before, after }) {
  const order = readOrder(file);
  const moved = movedUnderAsk(order, step, { seat: SIGNER, id, before,
    after });
  if (order.moved) {
    writeAtomic(file, `${JSON.stringify(order, null, 2)}\n`);
  }
  return moved;
}

/** Files the director's sign-off of `made` by the flow's own `step`. */
export async function signStep({ file, step, flow, mark }, made,
  { model, reviewFile: review }) {
  const recFile = path.join(docsDir(file), `${step}-sign-off.json`);
  writeAtomic(recFile, JSON.stringify({ ...signRecord(readOrder(file),
    made, { model, reviewFile: review }) }, null, 2));
  writeAtomic(file, `${JSON.stringify(withApproval(readOrder(file), step,
    uae(Date.now()), mark), null, 2)}\n`);
  const why = await refusedBy(flow, ['step', file, recFile]);
  if (!signedNow(readOrder(file), step)) return unsignedResult(step, why);
  // a passed picture holds nothing of its own step: the refusal's row, the
  // talk's and the unnamed finding's all go, whatever road left them
  for (const matter of [refusedMatter(step), talkId(step),
    findingsRow(step)]) rowGone(file, matter);
  return { ok: true };
}

export const approvedFor = (review, version) =>
  verdictOf(review) === 'approved'
  && review.includes(`\nVersion: ${version}\n`);

export function signRecord(order, made, { model, reviewFile: file }) {
  const rec = directorSignOff(order, { ...made, role: SIGNER },
    { version: made.orderFileVersion ?? 1, model });
  // every record names its talks, none of them too
  return { ...rec, talks: talksOf(order, made.artifact), reviewFile: file,
    reviewFiles: undefined,
    ...(made.design ? { design: made.design } : {}) };
}

/** The order with the seat's approval in its trail, as a make files it
 * (4rd): filed once, after an approved review only. */
export function withApproval(order, step, at,
  mark = documentMark(order, step)) {
  const had = standing(order, step, SIGNER).some((a) => !a.docMark
    || !mark || a.docMark === mark);
  return had ? order : { ...order, approvals: [...order.approvals ?? [],
    { ...trailOf(step, SIGNER, at, mark), via: 'review' }] };
}

/** How a film is read from its frames. */
const MOVING = 'A film is given as its note and figures, second by second. '
  + 'Refuse a thing it tells of that jumps, changes shape, appears or '
  + 'vanishes, or moves in a way no real thing would.';

const taskOf = (order, step, version, basis) => [
  `Judge the ${step} files sent, made for this client's website, by the`,
  'points, bans, signed concept and wishes below.',
  basis,
  'The first line of your answer is exactly "VERDICT: approved" or',
  '"VERDICT: changes-asked". The second is exactly this line:',
  `Version: ${version}`,
  'Then your reasons; each change you ask for goes on its own line',
  `starting with "- ". Order: ${order.client}.`,
  FINDINGS_NOTE,
  `If you ask for changes, end with one line {"taste":true|false}: ${TASTE_IS}`,
].join('\n');

/** Writes a film's note if it has none; refused while the owner holds
 * it (frames are never the other way). */
async function noted(at, order, notesRoot, ctx) {
  const note = readNote(hashOf(fs.readFileSync(at)), notesRoot);
  if (note && noteProblems(note).length === 0) return;
  const held = filmWatchHeld(ctx.deps.loop, ctx.deps.ledgerRoot);
  if (held) throw new FilmWatchHeld(held);
  await (ctx.deps.describe ?? describeFilm)(at, { root: notesRoot,
    usage: { job: ctx.jobNumber, step: 'motion-notes', role: MOTION_ROLE,
      use: MOTION_USE,
      service: 'website', root: ctx.deps.jobsRoot, spend: order.spend } });
}

/** The made files as sent: [{ name, bytes }]. A film is never cut into
 * frames (4ox): its note is written here if it has none, and the ask
 * door shows the judge that note and the measured figures. */
async function sentFiles(order, made, notesRoot, ctx, bytes) {
  const sent = [];
  // a frame set (.tar) is not a picture: its films stand for it
  for (const [n, f] of made.files.entries()) {
    if (/\.tar$/i.test(f)) continue;
    const at = path.resolve(f);
    if (isFilmName(at)) await noted(at, order, notesRoot, ctx);
    sent.push({ name: path.basename(at), bytes: bytes[n] });
  }
  return sent;
}

/** The review of this version: the one on file, else asked once. */
export async function reviewOf(order, step, made, file, ctx) {
  const bytes = bytesOf(made);
  const version = versionOf(made, bytes);
  const mark = markOf(bytes[0].toString('utf8'));
  // each round keeps its own review: the first one's points stay readable
  const round = roundOf(order, step);
  const out = path.join(docsDir(file),
    `${step}-review${round > 1 ? `-${round}` : ''}.md`);
  const had = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (had.includes(`\nVersion: ${version}\n`)) {
    return { out, text: had, version, mark };
  }
  // refused before anything is paid for: no judge without its basis
  const basis = judgeBasis(order, made.files);
  const notesRoot = docsDir(file);
  const files = await sentFiles(order, made, notesRoot, ctx, bytes);
  const moving = made.files.some(isFilmName) ? `\n\n${MOVING}` : '';
  const r = await withUsage({ actions: ACTIONS,
    job: ctx.jobNumber, step: `${step}-review`,
    role: SIGNER, service: 'website', root: ctx.deps.jobsRoot,
    spend: order.spend }, () => ctx.deps.ask({ channel: 'picture-judge',
      model: MODEL,
    system: buildSystem(SIGNER).text,
    task: taskOf(order, step, version, basis) + moving, files, notesRoot,
    step: 'review' }));
  // the version is what was sent, written by us: a paid review is never
  // asked again because the answer left the line out
  const text = writeReview(out, { text: r.text,
    inputTokens: r.units?.tokensIn, outputTokens: r.units?.tokensOut,
    thoughtTokens: 0 }, r.model, Number(r.costUsd ?? 0).toFixed(4), [],
  `Version: ${version}\n`);
  return { out, text, version, mark };
}

const ASK_AGAIN = 'You reviewed a picture and asked for no change that '
  + 'can be read. Say what is wrong with it. ' + FINDINGS_NOTE;

/** The findings the reviewer lists when asked again, or none where they
 * stay silent. */
async function listedAgain(answer, order, step, ctx) {
  try {
    const said = await withUsage({ actions: ACTIONS, job: ctx.jobNumber,
      step: `${step}-review`, role: SIGNER, service: 'website',
      root: ctx.deps.jobsRoot, spend: order.spend }, () => ctx.deps.ask({
      channel: 'picture-judge', model: MODEL, step: 'review',
      system: systemText(SIGNER, []), files: [],
      task: `${ASK_AGAIN}\n\nYour review:\n${answer}` }));
    return declared(findingsOf(said.text)).length
      ? findingsOf(said.text) : null;
  } catch {
    // a seat that gives nothing is an unanswered ask: the clock's
    return null;
  }
}

/** The row of a reviewer who has listed nothing: one a step. */
const findingsRow = (step) => `${step}/findings`;

/** The record of the review `r`, with the findings its reviewer declared:
 * asked again for them, in words and never by a make, where it declared
 * none. While their row is open nobody is asked: the order's clock or a
 * release takes it away. A review filed before its record was kept is its
 * filed text. */
async function recordOfReview(r, order, step, ctx) {
  const record = readRecord(r.out)
    ?? { verdict: null, answer: bodyOf(r.text), findings: [] };
  if (declared(record.findings).length) return record;
  if (openRows(ctx.file, ctx.jobNumber)
    .some((x) => x.matter === findingsRow(step))) return record;
  const findings = await listedAgain(record.answer, order, step, ctx);
  if (!findings) return record;
  writeRecord(r.out, { ...record, findings });
  return readRecord(r.out);
}

/** `deps`: { ask, jobsRoot, make }: the seat's door and the maker. */
export async function judgeStep({ file, step, flow, jobNumber, deps }) {
  const order = readOrder(file);
  if (signedNow(order, step)) return { ok: true };
  const made = (order.records ?? []).findLast((r) => r.artifact === step
    && r.kind === 'make');
  if (!JUDGED_STEPS.includes(step) || !made) {
    return { ok: false, code: 'failed',
      message: `${step}: no made picture step to judge` };
  }
  // the judged-run list (4wq) stands after any lift
  const held = heldWhy(judgingHeld(), deps?.loopCfg ?? loopConfig(),
    unlisted(order.orderId, currentScope()));
  if (held) {
    return wait(step, `waits for the creative director's review: ${held}`);
  }
  if (!deps?.ask) return wait(step, 'no creative director seat is '
    + 'connected');
  const gone = () => {
    const why = fileGone(file, step, made,
      jobNumber ?? order.jobNumber ?? order.orderId);
    return why ? wait(step, why) : null;
  };
  const missing = gone();
  if (missing) return missing;
  let r;
  // no approval for files that moved since the seat was handed them
  const sign = (m, by = { model: m.model, reviewFile: m.files[0] }) =>
    (r && movedSince(file, step, { before: r.version, after: versionOf(m),
      id: jobNumber ?? order.jobNumber ?? order.orderId })
      ? wait(step, movedWhy(step, SIGNER))
      : signStep({ file, step, flow, mark: r?.mark }, m, by));
  const photo = await freeByPhoto({ file, step, flow, jobNumber, made,
    deps });
  if (photo) return photo;
  try {
    r = await reviewOf(order, step, made, file, { jobNumber, deps });
  } catch (e) {
    if (e instanceof FilmWatchHeld) return wait(step, e.message);
    if (e instanceof JudgeBasisMissing) {
      return { ok: false, code: 'failed',
        message: `${step}: ${e.message}` };
    }
    throw e;
  }
  const ok = approvedFor(r.text, r.version);
  // the maker is told the reviewer's whole answer, never a selection
  const record = ok ? readRecord(r.out)
    : await recordOfReview(r, order, step, { file, jobNumber, deps });
  const points = record ? [record.answer] : [];
  let talk = await reviewTalk({ file, step, made, flow, jobNumber, deps },
    { ...r, ok, points, taste: tasteOf(r.text) });
  stampTalk(r.out, talk);
  // gone while it was reviewed: held before anything is bought or signed
  const since = gone();
  if (since) return since;
  const ctx = { file, step, made, r, talk, sign, flow, jobNumber, deps };
  // the ruling's act bought the new picture: it is judged anew
  if (roundOf(readOrder(file), step) > roundOf(order, step)) {
    return wait(step, 'remade on the ruling, waits for the creative '
      + 'director\'s review');
  }
  // the director refuses the picture made on the ruling
  if (!ok && talk?.acted && talk.stands === false) {
    ctx.talk = talk = notMet(file, talk);
  }
  // what a ruling cannot lift goes the way of any returned review
  if (!ok && wasRuled(talk) && talk.state === 'confirmed'
    && spokeOf(talk, r.version)) return byRuling(ctx);
  // ruled, and not ended by both: nothing is signed and nothing remade
  if (wasRuled(talk) && !goesOn(talk)) {
    return holdPicture(ctx, talk);
  }
  if (!ok) {
    const found = declared(record.findings).length > 0;
    if (!found) {
      const why = `${step}: held: the picture is refused and its reviewer `
        + 'has named nothing to change; they are asked again';
      fileHeld(file, { order: jobNumber, matter: findingsRow(step),
        seat: SIGNER, why, clock: true });
      return wait(step, why);
    }
    rowGone(file, findingsRow(step));
    if (found && makeLeft(readOrder(file), step, deps)) {
      return remake({ ...ctx, order }, points);
    }
    return holdPicture(ctx, talk, 'the picture is refused and no new one is '
      + 'left to buy');
  }
  return sign(made, { model: modelOf(r.text), reviewFile: r.out });
}
