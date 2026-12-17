// The floor beside the whole reference list (LEDGER 4nt): our picture
// judged blind, three references at a time, beside every reference of
// its kind that has pictures in org/visual-evidence.json (or the file
// MF_VISUAL_EVIDENCE names). The judge is the creative director's seat
// (Claude, org/runtime.json), through tools/lib/claude-ask.mjs and the
// usage gateway. The verdict is written for `visual-flow.mjs
// visual-floor` and `owner-show.mjs`. Exit code 3 when it fails.
//   node --import tsx tools/floor-all.mjs --kind card-page --job INT-x
//     --subject <piece> --ours a.png [b.png ...] --out verdict.json
//     [--seed n] [--capture dir] [--probe dir] [--film file]
// Motion, interaction, speed and the phone (LEDGER 4nt) are judged from
// what ours is measured as: --capture is a capture.mjs --video folder
// (recording and lab figures), --probe a visual-probe.mjs folder (hover,
// focus, menu, the phone at 390 and 360), --film the rendered mp4 of a
// story or an ad. Without them each of those is a gap and fails.
// A --capture folder made with `capture.mjs --scroll-set` also gives the
// phone as a person scrolls it (screens, swipe strips, folds opened); the
// references' sets are in their evidence (aspects.phone.phoneSet). Every
// side is given the set or none is: a mix is refused (phone-set.mjs).
// MF_JOBS_ROOT names the jobs folder; the job's order file holds the cap.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashedPictures } from './check-visual-evidence.mjs';
import {
  ensureReferences, evidencePictures,
} from './lib/ensure-references.mjs';
import { checkedSeat, seatModel, shuffler } from './lib/floor-run.mjs';
import { medianCriteria, medianRun } from './lib/floor-median.mjs';
import {
  evidenceNow, pictureVersion, productUiProblems, referencesOf,
} from './lib/visual-floor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FLAGS = ['--kind', '--job', '--subject', '--out', '--seed', '--runs',
  '--capture', '--probe', '--film'];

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
  if (referencesOf(a.kind).length === 0) {
    throw new Error(`no reference judges a ${a.kind}`);
  }
  return a;
}

const file = (p) => ({ name: path.basename(p),
  bytes: new Uint8Array(fs.readFileSync(p)) });

/** The pictures of each reference that has some on disk: a path that
 * does not exist is no picture, so that reference is not seen. */
export function picturesOf(kind, evidence, base = root) {
  const out = {};
  const seen = {};
  for (const id of referencesOf(kind)) {
    const ok = [...(evidence[id] ?? []), ...(evidence[id]?.aspectPictures
      ?? [])].map((p) => path.resolve(base, p))
      .filter((p) => fs.existsSync(p));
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
  const bad = productUiProblems(a.kind, JSON.parse(fs.readFileSync(
    process.env.MF_VISUAL_EVIDENCE ?? path.join(root,
      'org/visual-evidence.json'), 'utf8')));
  if (bad.length > 0) throw new Error(bad.join('; '));
  await ensureReferences({ pack: ['creative-director'],
    guidelines: true, evidence: true, pictures: evidencePictures(ev,
      referencesOf(a.kind), root) });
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
  const once = (seed) => m.marketingVisualJudge({ judge, now: () =>
    new Date().toISOString(), shuffle: shuffler(seed) }, { kind: a.kind,
    subject: a.subject, version: pictureVersion(a.ours[0]),
    ours: a.ours.map(file), pictures, evidence, live });
  const runs = Number(a.runs ?? 1);
  const base = a.seed === undefined ? undefined : Number(a.seed);
  const all = [];
  for (let i = 0; i < runs; i++) {
    all.push(await once(base === undefined ? undefined : base + i));
  }
  // Seed noise (about 0.3): the verdict kept is the median run by
  // overall; every run and the median per criterion go beside it.
  const v = medianRun(all);
  if (runs > 1) fs.writeFileSync(`${a.out}.runs.json`, JSON.stringify(
    { runs: all.map((r) => ({ oursOverall: r.oursOverall,
      outcome: r.outcome, costUsd: r.costUsd })),
    medians: medianCriteria(all) }, null, 2) + '\n');
  v.costUsd = all.reduce((t, r) => t + (r.costUsd ?? 0), 0);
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
