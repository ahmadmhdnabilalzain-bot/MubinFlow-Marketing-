process.env.MF_USAGE_SERVICE ??= 'website';
// The floor beside the whole reference list (LEDGER 4nt): our picture
// judged blind, three references at a time, beside every reference of
// its kind that has pictures in org/visual-evidence.json (or the file
// MF_VISUAL_EVIDENCE names). The judge is the creative director's seat
// (Claude, org/runtime.json), through tools/lib/claude-ask.mjs and the
// usage gateway. The verdict is written for `visual-flow.mjs
// visual-floor` and `owner-show.mjs`. Exit code 3 when it fails.
//   node --import tsx tools/floor-all.mjs --kind kit --job INT-x
//     --subject <piece> --ours a.png [b.png ...] --out verdict.json
//     [--seed n] [--runs n] [--capture dir] [--probe dir] [--film file]
//     [--arabic yes|no]
// The arabic aspect is scored only when the order holds Arabic:
// --arabic says so; without it, --lang ar does.
// With --runs n the judge runs n times (orders differ) and the verdict
// is the median of the runs (each run is kept as <out>.run<i>.json).
// Motion, interaction, speed and the phone (LEDGER 4nt) are judged from
// what ours is measured as: --capture is a capture.mjs --video folder
// (recording and lab figures), --probe a visual-probe.mjs folder (hover,
// focus, menu, the phone at 390 and 360), --film the rendered mp4 of a
// story or an ad. Without them each of those is a gap and fails.
// The creative director's rubric (LEDGER 4oh, tools/cd-judge.mjs) is
// asked of every kind it covers: --brief brief.json, --lang en|ar, and
// the piece's words from --piece piece.json (a page's from --capture).
// Every kind with pictures and copy also needs --business and --copy,
// so that each picture is checked to show the business (LEDGER 4og);
// a "no" fails.
// MF_JOBS_ROOT names the jobs folder; the job's order file holds the cap.
import 'tsx';
import fs from 'node:fs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { floorRow } from './lib/floor-row.mjs';
import { askedIfStands, holdRuled, orderFileOf, piecePrint,
  underOrder }
  from './lib/floor-hold.mjs';
import { held } from './lib/talk-ruling.mjs';
import { passes, waits } from './lib/talk-state.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashedPictures } from './check-visual-evidence.mjs';
import {
  ensureReferences, evidencePictures,
} from './lib/ensure-references.mjs';
import { checkedSeat, seatModel, shuffler } from './lib/floor-run.mjs';
import { judgeRuns } from './lib/floor-runs.mjs';
import { readRefused, splitRefused } from './lib/refused.mjs';
import {
  evidenceNow, pictureVersion, referencesOf,
} from './lib/visual-floor.mjs';
import { judgeCd, pieceFromCapture, readBrief, readPiece }
  from './lib/cd-judge.mjs';
import { sectorNote } from './lib/reference-index.mjs';
import { misfits, pictureFit } from './lib/picture-fit.mjs';
import rubric from '../org/cd-rubric.json' with { type: 'json' };
import { orderAsk } from './lib/order-context.mjs';
import { signedHeadlines } from './lib/signed-headlines.mjs';
import { paidPlace } from './lib/bought-place.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout', 'judge:web-copy'];

const CD_KINDS = Object.keys(rubric.kinds);
/** The pool service each kind's judge calls name (4vc). */
export const SERVICE_OF_KIND = { page: 'website',
  'app-screen': 'website', effect: 'website', post: 'social-content',
  story: 'social-content', ad: 'social-campaigns' };
// An effect is asked about its picture in tools/effects-beat.mjs; every
// other kind the rubric covers, an app screen included, is asked here.
export const FIT_KINDS = CD_KINDS.filter((k) => k !== 'effect');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLAGS = ['--kind', '--job', '--subject', '--out', '--seed',
  '--runs', '--capture', '--probe', '--film', '--piece', '--brief',
  '--lang', '--business', '--sector', '--order', '--arabic',
  '--words'];
const LOOSE = ['--ours', '--copy'];

function checkRubricArgs(a) {
  if (a.runs !== undefined && !(Number.isInteger(Number(a.runs))
    && Number(a.runs) >= 1 && Number(a.runs) <= 9)) {
    throw new Error('--runs is a whole number from 1 to 9');
  }
  a.lang ??= 'en';
  if (!['en', 'ar'].includes(a.lang)) throw new Error('--lang is en or ar');
  a.arabic ??= a.lang === 'ar' ? 'yes' : 'no';
  if (!['yes', 'no'].includes(a.arabic)) {
    throw new Error('--arabic is yes or no');
  }
  const covered = CD_KINDS.includes(a.kind);
  if (covered && !a.brief) throw new Error('--brief is required: the '
    + `creative director's rubric covers a ${a.kind}`);
  if (covered && !a.piece && !a.capture) {
    throw new Error('--piece (or --capture) gives the words of the piece');
  }
  if (FIT_KINDS.includes(a.kind) && (!a.business || a.copy.length === 0)) {
    throw new Error(`--business and --copy are required for a ${a.kind}`);
  }
}

export function parseArgs(argv) {
  const a = { ours: [], copy: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (LOOSE.includes(k)) {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        a[k.slice(2)].push(argv[++i]);
      }
    } else if (FLAGS.includes(k)) a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ['kind', 'job', 'subject', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  if (a.ours.length === 0) throw new Error('--ours names the pictures');
  if (a.sector !== undefined) referencesOf(a.kind, a.sector);
  checkRubricArgs(a);
  if (referencesOf(a.kind, a.sector).length === 0) {
    throw new Error(`no reference judges a ${a.kind}`);
  }
  return a;
}

const file = (p) => ({ name: path.basename(p),
  bytes: new Uint8Array(fs.readFileSync(p)) });

/** The pictures of each reference that has some on disk: a path that
 * does not exist is no picture, so that reference is not seen. */
export function picturesOf(kind, evidence, base = root,
  refused = readRefused().map((r) => r.path), sector = undefined) {
  const out = {};
  const seen = {};
  for (const id of referencesOf(kind, sector)) {
    const left = (evidence[id] ?? []).filter((p) => !refused.includes(p));
    if ((evidence[id] ?? []).length > 0 && left.length === 0) continue;
    const ok = [...left, ...(evidence[id]?.aspectPictures
      ?? [])].filter((p) => !refused.includes(p))
      .map((p) => path.resolve(base, p)).filter((p) => fs.existsSync(p));
    if (ok.length > 0) { out[id] = ok.map(file); seen[id] = ok; }
    else if ((evidence[id] ?? []).length > 0) {
      const held = hashedPictures();
      throw new Error(`${id}: ${held.has(evidence[id][0]) ? 'held by '
        + 'hash' : 'listed'} but not on this machine; capture again`);
    }
  }
  return { pictures: out, evidence: seen };
}

/** Picture fit (LEDGER 4og) and the rubric (4oh) of the kinds that
 * need them: { fit, cd }; cd is undefined for a kind it does not cover. */
async function rubricStep(a, seat, judge) {
  if (!CD_KINDS.includes(a.kind)) return { fit: [], cd: undefined };
  const fit = FIT_KINDS.includes(a.kind) ? await pictureFit({
    business: a.business, copy: a.copy[0], copies: a.copy, files: a.ours,
    ask: async (task, f) => (await judge({ task, files: [file(f)] })).text,
  }) : [];
  if (misfits(fit).length > 0) return { fit, cd: undefined };
  const piece = a.capture ? pieceFromCapture(JSON.parse(fs.readFileSync(
    path.join(a.capture, 'manifest.json'), 'utf8'))) : readPiece(a.piece);
  const cd = await judgeCd({ kind: a.kind, lang: a.lang, judge: seat,
    piece: { ...piece, signed: signedHeadlines(a.order) },
    brief: readBrief(a.brief), files: a.ours.map(file),
    ask: (task, files) => judge({ task, files }) });
  return { fit, cd };
}

export async function main(argv) {
  // a thrown call ends the command with its one row
  const a = parseArgs(argv);
<<<<<<< HEAD
  paidPlace(a.out);
  return floorRow(a, async () => {
    const ev = evidenceNow();
    await ensureReferences({ pack: ['creative-director'],
      guidelines: true, evidence: true, pictures: splitRefused(
        evidencePictures(ev, referencesOf(a.kind, a.sector), root)).reach,
      ...(a.sector ? { videoNotes: { sector: a.sector, job: a.job } }
        : {}) });
    const { claudeAsk } = await import('./lib/claude-ask.mjs');
    return judged(a, ev, claudeAsk);
  });
}

async function judged(a, ev, raw) {
  const order = orderFileOf(a);
||||||| merged common ancestors
  const ev = evidenceNow();
  await ensureReferences({ pack: ['creative-director'],
    guidelines: true, evidence: true, pictures: splitRefused(
      evidencePictures(ev, referencesOf(a.kind, a.sector), root)).reach,
    ...(a.sector ? { videoNotes: { sector: a.sector, job: a.job } }
      : {}) });
=======
  const ev = evidenceNow();
  await ensureReferences({ evidence: true, pictures: splitRefused(
      evidencePictures(ev, referencesOf(a.kind, a.sector), root)).reach,
    ...(a.sector ? { videoNotes: { sector: a.sector, job: a.job } }
      : {}) });
>>>>>>> origin/claude/w-fourth-join
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const claudeAsk = orderAsk(raw, a.order);
  const { buildSystem } = await import('./media-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const c = await import('../packages/contract/src/index.ts');
  const { gatherLive } = await import('./lib/live-gather.mjs');
  const { refsDir } = await import('./lib/references.mjs');
  const seat = seatModel();
  const { pictures, evidence } = picturesOf(a.kind, ev,
    root, undefined, a.sector);
  // A reference whose every picture the source refuses (4od) is left
  // out and named; it does not block the pass.
  const refusedIds = referencesOf(a.kind, a.sector).filter((id) =>
    (ev[id] ?? []).length > 0 && !pictures[id]);
  for (const id of refusedIds) console.log(`refused at source: ${id}`);
  const judge = checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ actions: ACTIONS,
      job: a.job, step: 'floor-all',
      role: 'creative-director', service: SERVICE_OF_KIND[a.kind] },
    () => claudeAsk({ channel: 'floor-judge',
      model: seat, system, task, files }));
    fs.appendFileSync(`${a.out}.answers.txt`,
      `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const { fit, cd } = await underOrder(order,
    () => rubricStep(a, seat, judge));
  if (misfits(fit).length > 0) {
    fs.writeFileSync(a.out, JSON.stringify({ job: a.job,
      subject: a.subject, judge: seat, outcome: 'fail', reason: 'a '
      + 'picture does not show the business', fit }, null, 2) + '\n');
    console.log(`floor ${a.kind} ${a.subject}: FAIL, a picture does not `
      + `show ${a.business}`);
    for (const x of misfits(fit)) console.log(`  ${x}`);
    process.exitCode = 3;
    return;
  }
  const live = await gatherLive({ ids: Object.keys(pictures), m, root,
    refDir: refsDir(), ours: { capture: a.capture, probe: a.probe,
      film: a.film },
    aspects: c.marketingAspectsOf(a.kind).filter((x) =>
      c.MARKETING_LIVE_ASPECTS.includes(x)) });
  const deps = { judge, now: () => new Date().toISOString(),
    talks: talkShelf(path.dirname(path.resolve(a.out))),
    seats: judgeSeats({ job: a.job }) };
  const judged = await underOrder(order, () => judgeRuns({ m, c, n:
    Number(a.runs ?? 1), out: a.out,
    deps,
    shuffleFor: (i) => shuffler(a.seed === undefined
      ? undefined : Number(a.seed) + i),
    input: { job: a.job, kind: a.kind, subject: a.subject,
      version: pictureVersion(a.ours[0]), ours: a.ours.map(file), pictures,
      evidence, live, unreachable: refusedIds,
      arabic: a.arabic === 'yes',
      ...(a.words ? { words: a.words } : {}),
      ...(cd ? { cd } : {}) } }));
  const v = await underOrder(order, () => askedIfStands(judged, deps,
    piecePrint(a.ours)));
  v.notes = [sectorNote(a.sector, v.references.length), ...v.notes]
    .slice(0, 12);
  v.jobNumber = a.job;
  if (order) v.orderFile = order;
  fs.writeFileSync(a.out, JSON.stringify(v, null, 2) + '\n');
  console.log(`floor of the whole list ${a.kind} ${a.subject}: `
    + `${v.outcome}; ours ${v.oursOverall}; beside ${v.references.length} `
    + `references, not seen ${v.notSeen.length}; summaries `
    + `${JSON.stringify(v.summary.ours)} against best `
    + `${JSON.stringify(v.summary.best)}; cost USD ${v.costUsd}`);
  for (const f of v.falls) console.log(`  falls short: ${f.criterion} `
    + `${f.ours} < ${f.floor}`);
  for (const g of v.liveGaps) console.log(`  not judged: ${g}`);
  if (v.cd) console.log(`  creative director: ${v.cd.pass ? 'pass'
    : 'FAIL'}, total ${v.cd.math.total}`);
  for (const n of v.notes) console.log(`  note: ${n}`);
  if (v.talk) holdRuled(a, v.talk);
  if (!passes(v)) process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
