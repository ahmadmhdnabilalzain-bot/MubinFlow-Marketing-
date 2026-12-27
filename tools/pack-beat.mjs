process.env.MF_USAGE_SERVICE ??= 'website';
// The pack beat check (LEDGER 4oa, 4nt): each sample brand pack of
// packages/logo-library is shown beside the HorizonX page it answers
// (the first screen and frames of its scroll film, from the held
// captures) and judged blind by the floor judge's seat (Claude,
// org/runtime.json, metered), in the floor's own scale. A verdict file
// per row goes to lab/w-gap-logos/verdicts-packs/.
//   node --import tsx tools/pack-beat.mjs [--row slug] [--round 1]
//     [--seed n] [--jobs 3]
// MF_JOBS_ROOT defaults to lab/w-gap-logos/jobs (job INT-pack-beat).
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
import { fileVerdict } from './logo-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const VERDICTS = J('lab/w-gap-logos/verdicts-packs');
const JOB = 'INT-pack-beat';

export function parseArgs(argv) {
  const a = { round: 1, jobs: 3 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--row', '--round', '--seed', '--jobs'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  a.jobs = Number(a.jobs);
  return a;
}

/** The pictures of a pack the judge is given: the cover, the logo
 * suite, the applications and the overview, whichever the kind holds. */
export function ourPictures(pack) {
  const pick = (re) => pack.files.filter((f) => re.test(f.path));
  const names = { suite: [/^slides\/01\.png$/, /^slides\/02\.png$/,
    /^applications-board\.png$/], series: [/^slides\/01\.png$/,
    /^overview-board\.png$/, /^slides\/04\.png$/], deck: [/^slides\/01\.png$/,
    /^overview-sheet\.png$/, /^slides\/04\.png$/] }[pack.spec.kind];
  return names.flatMap(pick).map((f, i) => ({ name: `ours-${i + 1}.png`,
    bytes: new Uint8Array(f.data) }));
}

/** The rival page's first screen and its scroll film itself: the judge
 * is given the film's note, never frames of it (LEDGER 4ox). */
export function rivalPictures(dir) {
  return [{ name: 'rival-1.png', bytes: new Uint8Array(readHeld(root,
    `${dir}/desktop-first.png`)) }, { name: 'rival-scroll.webm',
    bytes: new Uint8Array(readHeld(root, `${dir}/scroll.webm`)) }];
}

/** One pack judged and filed. `env.dir`, `env.rivals`, `env.say` and
 * `env.out` stand in for the folders, pictures and seats in a test. */
export async function judgeOne(env, brand, row, a) {
  const verdicts = env.dir ?? VERDICTS;
  const dir = path.join(env.out ?? J('lab/w-gap-logos/pairs-packs'),
    `${row}--r${a.round}`);
  fs.mkdirSync(dir, { recursive: true });
  const pack = await env.lib.marketingBrandPack(brand);
  const ours = ourPictures(pack);
  for (const f of ours) fs.writeFileSync(path.join(dir, f.name), f.bytes);
  const theirs = (env.rivals ?? rivalPictures)(`lab/w-hx-b/shots/${row}`);
  const answers = path.join(dir, 'answers.txt');
  const d = { shuffle: env.shuffler(a.seed === undefined ? undefined
    : Number(a.seed)), now: () => new Date().toISOString(),
  compare: env.compare, judge: env.judge(answers) };
  // the row's own verdict file, which its talk is kept in
  const kept = path.join(verdicts, `${row}.json`);
  const waits = noNewPiece(kept, { pictures: ours,
    version: versionOf(...ours.map((x) => x.bytes)) });
  if (waits) {
    console.log(`${row}: ${waits}`);
    process.exitCode = 1;
    return null;
  }
  const v = await env.logoPairJudge(d, { kind: 'pack', logo: brand.id, row,
    round: a.round, rival: { id: 'horizonx', url: `https://horizonx.so/`
      + `explore/${row}` }, ours, theirs });
  const talk = stopIfRuled(await pairTalk(fileVerdict(verdicts, v), v, {
    job: JOB, maker: 'logo-designer', pictures: ours,
    rival: { pictures: theirs },
    say: env.say ?? meteredSay({ job: JOB, step: 'pack-beat',
      service: 'logo-and-identity' }) }));
  console.log(`${row} <- ${brand.id} (${brand.kind}) r${a.round}: `
    + `${v.outcome}; ours ${v.oursOverall} originality ${v.oursOriginality}`
    + ` vs ${v.rivalOriginality}; falls ${v.falls.map((x) => `${x.criterion}`
      + ` ${x.ours}<${x.floor}`).join(', ') || 'none'}; USD ${v.costUsd}`);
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
  const lib = await import('../packages/logo-library/src/pack.ts');
  const { PACK_BRANDS } = await import(
    '../packages/logo-library/src/pack-brands.ts');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const judge = (answers) => checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: JOB, step: 'pack-beat',
      role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system,
      task, files }));
    fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
      + `${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const env = { lib, judge, shuffler, logoPairJudge,
    compare: marketingFloorCompare };
  const todo = PACK_BRANDS.flatMap((b) => b.rows.map((r) => [b, r]))
    .filter(([, r]) => !a.row || r === a.row);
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
