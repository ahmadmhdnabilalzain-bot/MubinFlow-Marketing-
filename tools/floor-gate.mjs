process.env.MF_USAGE_SERVICE ??= 'website';
// The floor gate (LEDGER 4mg, 4mw): our picture or page beside live
// captures of three floor sites of its sector, judged blind by the
// creative director's seat (Claude Opus, the model of org/runtime.json;
// LEDGER 4na, 4nb), which reads the captures as images (a film as six
// stills), metered through the usage gateway.
// The verdict is written for `visual-flow.mjs floor`; the captures live
// in a temporary folder that is removed, never committed.
//   node --import tsx tools/floor-gate.mjs --kind pictures --job INT-x
//     --subject <concept id> --sector "<the client's sector>" --round 1
//     --ours a.png [b.png ...] --out verdict.json [--seed n]
//   node --import tsx tools/floor-gate.mjs --kind page --job INT-x
//     --subject v<n> --sector "..." --round 1 --ours-url <http://...>
//     (a page served on this machine; or --ours-dir <capture folder>)
//     --out verdict.json [--seed n]
//     [--order order.json]  (its shared context goes to the judge, 4px)
// MF_JOBS_ROOT names the jobs folder; the job's order file holds the
// cap. Exit code 3 when the work goes back or is held, 0 when it passes.
import 'tsx';
import { OWNER_ONLY } from './lib/judge-by.mjs';
import fs from 'node:fs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { floorRow } from './lib/floor-row.mjs';
import { askedIfStands, holdRuled, orderFileOf, piecePrint,
  underOrder }
  from './lib/floor-hold.mjs';
import { held } from './lib/talk-ruling.mjs';
import { passes, unsettled, waits } from './lib/talk-state.mjs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  captureFiles, checkedSeat, seatModel, shuffler, stillFiles,
} from './lib/floor-run.mjs';
import { layoutGate } from './lib/floor-layout-gate.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { cachedCaptureDir, pruneCache } from './lib/capture-cache.mjs';
import { paidPlace } from './lib/bought-place.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The judge, given the order's shared context first (LEDGER 4px). */
export const withContext = (judge, context) => (!context ? judge
  : (r) => judge({ ...r, task: `${context}\n\n${r.task}` }));

export function parseArgs(argv) {
  const a = { ours: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ours') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        a.ours.push(argv[++i]);
      }
    } else if (['--kind', '--job', '--subject', '--sector', '--round',
      '--ours-url', '--ours-dir', '--out', '--seed', '--order',
      '--words'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ['kind', 'job', 'subject', 'sector', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  if (!['pictures', 'page'].includes(a.kind)) {
    throw new Error('--kind is pictures or page');
  }
  return a;
}

/** Ours as the judge is given it, and the capture folder of a page. */
async function oursOf(a, tmp, cap) {
  if (a.kind === 'pictures') {
    if (a.ours.length === 0) throw new Error('--ours names the pictures');
    return { ours: stillFiles(a.ours) };
  }
  if (a['ours-dir']) {
    return { ours: captureFiles(a['ours-dir']), dir: a['ours-dir'] };
  }
  if (!a['ours-url']) throw new Error('a page needs --ours-url or '
    + '--ours-dir');
  const dir = path.join(tmp, 'ours');
  return { ours: await cap(a['ours-url'], dir, true), dir };
}

/** Captures a page into `out` (with a film unless `video` is false),
 * and reads it. */
async function capturePage(url, out, local, video = true) {
  const { capture } = await import('../packages/web-capture/src/index.ts');
  const r = await capture(url, { out, video,
    ...(local ? { allowLocal: true } : {}) });
  if (!r.ok) throw new Error(`capture of ${url}: ${r.status}: ${r.why}`);
  return captureFiles(out);
}

/** A floor site's capture, once a day however many judgements ask: a
 * film only for a kind whose judge reads frames (not 'pictures'). */
async function referenceCapture(url, kind, cap, at) {
  const video = kind !== 'pictures';
  const day = at.slice(0, 10);
  pruneCache(root, day);
  const dir = await cachedCaptureDir({ root, url, video, day,
    make: (out) => cap(url, out, false, video) });
  return captureFiles(dir);
}

/** Writes the verdict and says what it is; exit code 3 unless it passed. */
export function finish(a, v) {
  fs.writeFileSync(a.out, JSON.stringify(v, null, 2) + '\n');
  console.log(`floor gate ${a.kind} ${a.subject} round ${v.round}: `
    + `${v.outcome}; ours ${v.oursOverall}; summaries `
    + `${JSON.stringify(v.summary.ours)} against best floor `
    + `${JSON.stringify(v.summary.best)}; `
    + `cost USD ${v.costUsd}`);
  for (const f of v.falls) {
    console.log(`  falls short: ${f.criterion} ${f.ours} < ${f.floor}`);
  }
  for (const r of v.reskin) console.log(`  re-skin (${r.by}): ${r.url}: `
    + r.reason);
  if (v.talk && unsettled(v.talk)) console.log(
    `  talk ${v.talk.id} is not settled: it holds the work`);
  if (v.talk) holdRuled(a, v.talk);
  if (!passes(v)) process.exitCode = 3;
}

/** The floor verdict of one set of arguments (`parseArgs`), the one
 * function the command line and the concept preview (LEDGER 4qe) both
 * run. `d` may replace the parts that reach the network or a model:
 * `capturePage(url, out)`, `judge({ task, files })` and `ensure()`. The
 * verdict is returned; the answers are filed beside `a.out`. */
export async function floorVerdict(a, d = {}) {
  if (a.judgeBy === 'owner') throw new Error(`floor judge: ${OWNER_ONLY}`);
  paidPlace(a.out);
  if (d.ensure) await d.ensure();
  else await ensureReferences({});
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-gate-'));
  const cap = d.capturePage ?? capturePage;
  try {
    const { ours, dir } = await oursOf(a, tmp, cap);
    const round = Number(a.round ?? 1);
    const now = () => new Date().toISOString();
    if (dir) {
      // LEDGER 4mt: the free layout check comes before any paid call.
      const g = layoutGate(m.marketingFloorLayoutVerdict, { dir, root,
        job: a.job, kind: a.kind, subject: a.subject, round,
        sector: a.sector, now });
      if (g.verdict) return g.verdict;
      ours.notes = [...(ours.notes ?? []), g.note];
    }
    const judge = d.judge ?? (async ({ task, files }) => {
      const r = await withUsage({ actions: ACTIONS,
        job: a.job, step: 'floor-gate',
        role: 'creative-director' }, () => claudeAsk({ channel: 'floor-judge',
          model: seat,
        system, task, files }));
      // Every answer is filed beside the verdict, as the judge said it.
      fs.appendFileSync(`${a.out}.answers.txt`,
        `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
      return { text: r.text, costUsd: r.costUsd, model: r.model };
    });
    const deps = { talks: talkShelf(path.dirname(path.resolve(a.out))),
      seats: judgeSeats({ job: a.job }),
      shuffle: shuffler(a.seed === undefined ? undefined
        : Number(a.seed)), now,
    capture: (url) => referenceCapture(url, a.kind, cap, now()),
    judge: checkedSeat(withContext(judge, a.context), seat) };
    const v = await m.marketingFloorJudge(deps, { job: a.job, kind: a.kind,
      subject: a.subject, round, sector: a.sector, ours,
      ...(a.concept ? { concept: a.concept } : {}),
<<<<<<< HEAD
      ...(a.words ? { words: a.words } : {}),
      guidelines: m.marketingFloorGuidelinesInUse(
        (await import('../packages/contract/src/index.ts'))
          .marketingFloorSectorOf(a.sector) ?? 'all', a.kind, root) });
    return await askedIfStands(v, deps, piecePrint(a.ours));
||||||| merged common ancestors
      ...(a.words ? { words: a.words } : {}),
      guidelines: m.marketingFloorGuidelinesInUse(
        (await import('../packages/contract/src/index.ts'))
          .marketingFloorSectorOf(a.sector) ?? 'all', a.kind, root) });
=======
      ...(a.words ? { words: a.words } : {}) });
>>>>>>> origin/claude/w-fourth-join
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

export async function main(argv, d = {}) {
  const a = parseArgs(argv);
  if (a.order) {
    const { orderContext } = await import('./lib/order-context.mjs');
    a.context = orderContext(JSON.parse(
      fs.readFileSync(a.order, 'utf8')));
  }
  const order = orderFileOf(a);
  // a thrown call ends the command with its one row
  await floorRow(a, async () => {
    const v = await underOrder(order, () => floorVerdict(a, d));
    finish(a, order ? { ...v, orderFile: order } : v);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
