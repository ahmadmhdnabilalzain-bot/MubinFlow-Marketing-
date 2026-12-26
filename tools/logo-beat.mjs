process.env.MF_USAGE_SERVICE ??= 'logo-and-identity';
// The logo beat check (LEDGER 4oa, 4nt): each placeholder logo of
// packages/logo-library is shown beside the HorizonX page it answers
// (the stage cut from the held capture) and judged blind by the floor
// judge's seat (Claude, org/runtime.json, metered), in the floor's own
// scale. A verdict file per row goes to lab/w-gap-logos/verdicts/; a
// row moves from gap to ours only with a winning one.
//   node --import tsx tools/logo-beat.mjs [--logo id] [--row slug]
//     [--round 1] [--seed n] [--jobs 4]
// MF_JOBS_ROOT defaults to lab/w-gap-logos/jobs (job INT-logo-beat).
import 'tsx';
import { meteredSay } from './lib/judge-talk.mjs';
import { ruledStop } from './lib/judge-talk.mjs';
import { noNewPiece, pairTalk, stopIfRuled, versionOf }
  from './lib/pair-talk.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { readHeld } from './lib/references.mjs';
import { stagePng } from './lib/logo-stage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const VERDICTS = J('lab/w-gap-logos/verdicts');
const JOB = 'INT-logo-beat';
const COVER = { w: 692, h: 368 };
const PARTS = ['d', 'd2', 'd3'];

export function parseArgs(argv) {
  const a = { round: 1, jobs: 4 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--logo', '--row', '--round', '--seed', '--jobs'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  a.jobs = Number(a.jobs);
  return a;
}

/** The catalogue rows of the placeholder logo library: slug, the page
 * address and the folder of its captures. */
export function logoRows(rootDir = root) {
  const out = [];
  for (const part of PARTS) {
    const f = path.join(rootDir, 'org/horizonx-catalogue', `${part}.json`);
    if (!fs.existsSync(f)) continue;
    for (const r of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      if (r.gap?.unit !== 'placeholder-logo-library' && !(r.ours ?? [])
        .some((x) => x.startsWith('packages/logo-library'))) continue;
      const url = Array.isArray(r.url) ? r.url.join('') : r.url;
      out.push({ slug: url.split('/').pop(), url, part,
        dir: r.capture.dir });
    }
  }
  return out;
}

/** Files a verdict, replacing the same row and round. */
export function fileVerdict(dir, v) {
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${v.row}.json`);
  const rec = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    : { row: v.row, logo: v.logo, rounds: [] };
  const at = rec.rounds.findIndex((x) => x.round === v.round);
  if (at >= 0) rec.rounds[at] = v; else rec.rounds.push(v);
  rec.rounds.sort((x, y) => x.round - y.round);
  rec.logo = v.logo;
  rec.latest = v.outcome;
  fs.writeFileSync(f, `${JSON.stringify(rec, null, 1)}\n`);
  return f;
}

async function pairFiles(row, logo, round) {
  const m = await import('../packages/logo-library/src/index.ts');
  const dir = J('lab/w-gap-logos/pairs', `${row.slug}--r${round}`);
  fs.mkdirSync(dir, { recursive: true });
  const ours = await m.marketingLogoCover(logo);
  const shot = path.join(row.dir, 'desktop.png');
  readHeld(root, shot);
  const { png } = await stagePng(J(shot), COVER);
  fs.writeFileSync(path.join(dir, 'ours-1.png'), ours);
  fs.writeFileSync(path.join(dir, 'rival-1.png'), png);
  return { dir, ours: [{ name: 'ours-1.png', bytes: new Uint8Array(ours) }],
    theirs: [{ name: 'rival-1.png', bytes: new Uint8Array(png) }] };
}

/** One row judged and filed. `env.dir`, `env.files` and `env.say` stand in
 * for the verdicts folder, the pictures and the talk's seats in a test. */
export async function judgeOne(env, row, logo, a) {
  const verdicts = env.dir ?? VERDICTS;
  const { judge, shuffler } = env;
  const f = await (env.files ?? pairFiles)(row, logo, a.round);
  const answers = path.join(f.dir, 'answers.txt');
  const d = { shuffle: shuffler(a.seed === undefined ? undefined
    : Number(a.seed)), now: () => new Date().toISOString(),
  compare: env.compare, judge: judge(answers) };
  // the row's own verdict file, which its talk is kept in
  const kept = path.join(verdicts, `${row.slug}.json`);
  const waits = noNewPiece(kept, { pictures: f.ours,
    version: versionOf(...f.ours.map((x) => x.bytes)) });
  if (waits) {
    console.log(`${row.slug}: ${waits}`);
    process.exitCode = 1;
    return null;
  }
  const v = await env.logoPairJudge(d, { logo, row: row.slug,
    round: a.round, rival: { id: 'horizonx', url: row.url },
    ours: f.ours, theirs: f.theirs });
  const talk = stopIfRuled(await pairTalk(fileVerdict(verdicts, v), v, {
    job: JOB, maker: 'logo-designer', pictures: f.ours,
    rival: { pictures: f.theirs },
    say: env.say ?? meteredSay({ job: JOB, step: 'logo-beat',
      service: 'logo-and-identity' }) }));
  console.log(`${row.slug} <- ${logo} r${a.round}: ${v.outcome}; ours `
    + `${v.oursOverall} originality ${v.oursOriginality} vs `
    + `${v.rivalOriginality}; falls ${v.falls.map((x) => `${x.criterion} `
      + `${x.ours}<${x.floor}`).join(', ') || 'none'}; USD ${v.costUsd}`);
  return v;
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-logos/jobs');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { logoPairJudge } = await import('./lib/logo-pair.mjs');
  const { marketingFloorCompare } = await import(
    '../packages/contract/src/marketing-floor-verdict.ts');
  const lib = await import('../packages/logo-library/src/index.ts');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const judge = (answers) => checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: JOB, step: 'logo-beat',
      role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system,
      task, files }));
    fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
      + `${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const env = { judge, shuffler, logoPairJudge,
    compare: marketingFloorCompare };
  const todo = [];
  for (const row of logoRows()) {
    if (a.row && row.slug !== a.row) continue;
    const logo = lib.MARKETING_LOGOS.find((l) => l.rows.includes(row.slug));
    if (!logo || (a.logo && logo.id !== a.logo)) continue;
    todo.push([row, logo.id]);
  }
  if (todo.length === 0) throw new Error('no row matches');
  const queue = [...todo];
  const run = async () => {
    for (let t = queue.shift(); t; t = queue.shift()) {
      await judgeOne(env, t[0], t[1], a);
    }
  };
  await Promise.all(Array.from({ length: Math.min(a.jobs, todo.length) },
    run));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
