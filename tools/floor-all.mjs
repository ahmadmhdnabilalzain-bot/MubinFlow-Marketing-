// The floor beside the whole reference list (LEDGER 4nt): our picture
// judged blind, three references at a time, beside every reference of
// its kind that has pictures in org/visual-evidence.json (or the file
// MF_VISUAL_EVIDENCE names). The judge is the creative director's seat
// (Claude, org/runtime.json), through tools/lib/claude-ask.mjs and the
// usage gateway. The verdict is written for `visual-flow.mjs
// visual-floor` and `owner-show.mjs`. Exit code 3 when it fails.
//   node --import tsx tools/floor-all.mjs --kind card-page --job INT-x
//     --subject <piece> --ours a.png [b.png ...] --out verdict.json
//     [--seed n] [--runs n] [--capture dir] [--probe dir] [--film file]
// With --runs n the judge runs n times (orders differ) and the verdict
// is the median of the runs (each run is kept as <out>.run<i>.json).
// Motion, interaction, speed and the phone (LEDGER 4nt) are judged from
// what ours is measured as: --capture is a capture.mjs --video folder
// (recording and lab figures), --probe a visual-probe.mjs folder (hover,
// focus, menu, the phone at 390 and 360), --film the rendered mp4 of a
// story or an ad. Without them each of those is a gap and fails.
// MF_JOBS_ROOT names the jobs folder; the job's order file holds the cap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashedPictures } from './check-visual-evidence.mjs';
import {
  ensureReferences, evidencePictures,
} from './lib/ensure-references.mjs';
import { checkedSeat, seatModel, shuffler } from './lib/floor-run.mjs';
import { medianVerdict } from './lib/floor-median.mjs';
import { readRefused, splitRefused } from './lib/refused.mjs';
import {
  evidenceNow, pictureVersion, referencesOf,
} from './lib/visual-floor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLAGS = ['--kind', '--job', '--subject', '--out', '--seed',
  '--runs', '--capture', '--probe', '--film'];

export function parseArgs(argv) {
  const a = { ours: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ours') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        a.ours.push(argv[++i]);
      }
    } else if (FLAGS.includes(k)) a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ['kind', 'job', 'subject', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  if (a.ours.length === 0) throw new Error('--ours names the pictures');
  if (a.runs !== undefined && !(Number.isInteger(Number(a.runs))
    && Number(a.runs) >= 1 && Number(a.runs) <= 9)) {
    throw new Error('--runs is a whole number from 1 to 9');
  }
  if (referencesOf(a.kind).length === 0) {
    throw new Error(`no reference judges a ${a.kind}`);
  }
  return a;
}

const file = (p) => ({ name: path.basename(p),
  bytes: new Uint8Array(fs.readFileSync(p)) });

/** The pictures of each reference that has some on disk: a path that
 * does not exist is no picture, so that reference is not seen. */
export function picturesOf(kind, evidence, base = root,
  refused = readRefused().map((r) => r.path)) {
  const out = {};
  const seen = {};
  for (const id of referencesOf(kind)) {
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

export async function main(argv) {
  const a = parseArgs(argv);
  const ev = evidenceNow();
  await ensureReferences({ pack: ['creative-director'],
    guidelines: true, evidence: true, pictures: splitRefused(
      evidencePictures(ev, referencesOf(a.kind), root)).reach });
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const c = await import('../packages/contract/src/index.ts');
  const { gatherLive } = await import('./lib/live-gather.mjs');
  const { refsDir } = await import('./lib/references.mjs');
  const seat = seatModel();
  const { pictures, evidence } = picturesOf(a.kind, ev);
  // A reference whose every picture the source refuses (4od) is left
  // out and named; it does not block the pass.
  const refusedIds = referencesOf(a.kind).filter((id) =>
    (ev[id] ?? []).length > 0 && !pictures[id]);
  for (const id of refusedIds) console.log(`refused at source: ${id}`);
  const judge = checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: a.job, step: 'floor-all',
      role: 'creative-director' }, () => claudeAsk({ model: seat, system,
      task, files }));
    fs.appendFileSync(`${a.out}.answers.txt`,
      `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const live = await gatherLive({ ids: Object.keys(pictures), m, root,
    refDir: refsDir(), ours: { capture: a.capture, probe: a.probe,
      film: a.film },
    aspects: c.marketingAspectsOf(a.kind).filter((x) =>
      c.MARKETING_LIVE_ASPECTS.includes(x)) });
  const n = Number(a.runs ?? 1);
  const runs = [];
  for (let i = 0; i < n; i++) {
    const r = await m.marketingVisualJudge({ judge, now: () =>
      new Date().toISOString(), shuffle: shuffler(a.seed === undefined
        ? undefined : Number(a.seed) + i) }, { kind: a.kind,
      subject: a.subject, version: pictureVersion(a.ours[0]),
      ours: a.ours.map(file), pictures, evidence, live,
      unreachable: refusedIds });
    if (n > 1) fs.writeFileSync(`${a.out}.run${i + 1}.json`,
      JSON.stringify(r, null, 2) + '\n');
    runs.push(r);
  }
  const v = n === 1 ? runs[0] : medianVerdict(runs, c);
  fs.writeFileSync(a.out, JSON.stringify(v, null, 2) + '\n');
  console.log(`floor of the whole list ${a.kind} ${a.subject}: `
    + `${v.outcome}; ours ${v.oursOverall}; beside ${v.references.length} `
    + `references, not seen ${v.notSeen.length}; summaries `
    + `${JSON.stringify(v.summary.ours)} against best `
    + `${JSON.stringify(v.summary.best)}; cost USD ${v.costUsd}`);
  for (const f of v.falls) console.log(`  falls short: ${f.criterion} `
    + `${f.ours} < ${f.floor}`);
  for (const g of v.liveGaps) console.log(`  not judged: ${g}`);
  for (const n of v.notes) console.log(`  note: ${n}`);
  if (v.outcome !== 'pass') process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
