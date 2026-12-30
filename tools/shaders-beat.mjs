process.env.MF_USAGE_SERVICE ??= 'website';
// The beat check for the shader editor's looks (LEDGER 4nt, 4oa, 4nd):
// a look of ours, drawn by the real renderer, beside the held
// HorizonX recording of the shader it answers, judged blind by the
// creative director's seat (Claude, org/runtime.json, metered) in the
// floor's own scale (packages/marketing floor-pair). Verdicts go to
// lab/w-gap-shaders/verdicts/; the judge's answers and our stills to
// lab/w-gap-shaders/pairs/. Pictures of the rival never leave this
// machine (LEDGER 4mg): the pairs' rival-*.png are git-ignored.
//   node --import tsx tools/shaders-beat.mjs --look <id> | --tech <id>
//     [--round n] [--seed n] [--url <catalogue url>]
import 'tsx';
import fs from 'node:fs';
import { holdJudged } from './lib/judge-held.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ensureReferences } from './lib/ensure-references.mjs';
import { fetchOne, readList, refsDir } from './lib/references.mjs';
import { theirStills, verdictName } from './lib/shaders-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
const LAB = J('lab/w-gap-shaders');
const JOB = 'INT-shaders-beat';
const LOOKS = J('packages/shader-library/src/looks/looks.json');

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--look', '--tech', '--round', '--seed', '--url']
      .includes(k)) a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  if (!a.look && !a.tech) throw new Error('give --look or --tech');
  return a;
}

/** The catalogue row a look answers: capture folder of its url. */
export function captureOf(url) {
  for (const p of ['d', 'd2', 'd3']) {
    const rows = JSON.parse(fs.readFileSync(J('org/horizonx-catalogue',
      `${p}.json`), 'utf8'));
    const r = rows.find((x) => x.url === url && x.capture?.dir);
    if (r) return r.capture.dir;
  }
  throw new Error(`no capture for ${url}`);
}

/** Brings one held file into this checkout from the references clone. */
export function bring(rel) {
  if (fs.existsSync(J(rel))) return;
  const dir = refsDir();
  execFileSync('git', ['-C', dir, 'sparse-checkout', 'add', '--no-cone',
    `/${rel}`]);
  const list = ['lab/w-hx-d/shots.sha256', 'lab/w-hx-d2/shots.sha256',
    'lab/w-hx-d3/shots.sha256'].filter((l) => fs.existsSync(J(l)))
    .flatMap((l) => readList(root, l)).find((e) => e.path === rel);
  if (!list) throw new Error(`${rel} is in no hash list`);
  const gap = fetchOne(root, dir, rel, list.hash);
  if (gap) throw new Error(gap);
}

async function stillsOfOurs(row, dir) {
  const { openLooks } = await import('../packages/shader-library/live/'
    + 'looks-bundle.ts');
  const tech = (await import('../packages/shader-library/src/looks/'
    + 'techniques.ts')).marketingTechniqueById(row.tech);
  const { browser, frame } = await openLooks();
  try {
    return await Promise.all([0, 1, 2].map(async (i) => {
      const f = path.join(dir, `ours-${i + 1}.png`);
      fs.writeFileSync(f, await frame(row, {}, tech.stillAt + i, 654,
        783));
      return f;
    }));
  } finally { await browser.close(); }
}

const bytes = (f) => ({ name: path.basename(f),
  bytes: new Uint8Array(fs.readFileSync(f)) });

export async function judgeLook(a, row, d) {
  const url = a.url ?? row.answers[0];
  const dir = path.join(LAB, 'pairs', `${row.id}--r${a.round}`);
  fs.mkdirSync(dir, { recursive: true });
  const cap = captureOf(url);
  bring(`${cap}/motion.webm`);
  const theirs = theirStills(J(cap, 'motion.webm'), dir);
  // the stills are a code-only pixel check that the stage is laid out;
  // the judge is given the film's note, never frames (LEDGER 4ox)
  if (!theirs) return { skipped: 'no laid-out seconds in the recording' };
  const ours = await stillsOfOurs(row, dir);
  const v = await d.judgePair({ effect: row.id, round: a.round,
    rival: { id: 'horizonx', name: 'HorizonX', piece: path.basename(url),
      url }, ours: ours.map(bytes), dir, theirs: [{ name: 'rival-motion.webm',
      bytes: new Uint8Array(fs.readFileSync(J(cap, 'motion.webm'))) }] });
  const file = path.join(LAB, 'verdicts', verdictName(row.id, a.round));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ ...v, url, look: row.id },
    null, 1)}\n`);
  for (const f of ours) { // small files to keep; the png was the input
    execFileSync('convert', [f, '-quality', '80',
      f.replace(/\.png$/, '.webp')]);
    fs.rmSync(f);
  }
  return { file, v };
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= path.join(LAB, 'jobs');
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const rows = JSON.parse(fs.readFileSync(LOOKS, 'utf8')).filter(
    (r) => (a.look ? r.id === a.look : r.tech === a.tech));
  if (rows.length === 0) throw new Error('no look matches');
  for (const row of rows.slice(0, a.look ? 1 : 8)) {
    const dir = path.join(LAB, 'pairs', `${row.id}--r${a.round}`);
    const answers = path.join(dir, 'answers.txt');
    const dep = { talks: talkShelf(path.join(LAB, 'verdicts')),
      seats: judgeSeats({ job: JOB }),
      shuffle: shuffler(a.seed === undefined ? undefined
      : Number(a.seed)), now: () => new Date().toISOString(),
    judge: checkedSeat(async ({ task, files }) => {
      const r = await withUsage({ job: JOB, step: 'beat-check',
        role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
          model: seat,
        system, task, files }));
      fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
        + `${r.text}\n`);
      return { text: r.text, costUsd: r.costUsd, model: r.model };
    }, seat) };
    const out = await judgeLook(a, row, { judgePair: (i) =>
      m.marketingEffectPairJudge(dep, i) });
    if (out.skipped) { console.log(`${row.id}: skipped, ${out.skipped}`);
      continue; }
    const v = out.v;
    await holdJudged({ dir: path.join(LAB, 'verdicts'), job: JOB, kind: 'look',
      subject: row.id }, v.talk, dep.seats);
    console.log(`${row.id} r${a.round}: ${v.outcome}; ours `
      + `${v.oursOverall} originality ${v.oursOriginality} vs `
      + `${v.rivalOriginality}; falls ${v.falls.map((f) =>
        `${f.criterion} ${f.ours}<${f.floor}`).join(', ') || 'none'}; `
      + `USD ${v.costUsd}`);
    if (!a.look) break; // one judged look is enough for a technique
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
