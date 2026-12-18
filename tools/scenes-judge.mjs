// Judges one of our real-time scenes beside the HorizonX scene it is
// meant to match (LEDGER 4oa, 4nh, 4nt): the floor's pair judge for live
// effects (marketingEffectPairJudge), blind, in a random order, seat
// Claude (org/runtime.json), metered with no cap (4nd, 4of). Ours are
// four stills of the scene over two seconds; theirs four frames of the
// card clip held in the references clone. The verdict goes to
// lab/w-gap-props/scene-verdicts/<id>--r<round>.json.
//   node --import tsx tools/scenes-judge.mjs --id <scene> [--round 1]
//     [--seed n]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { readHeld } from './lib/references.mjs';
import { shootScenes } from './lib/scenes/shoot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIR = path.join(ROOT, 'lab', 'w-gap-props');
const JOB = 'INT-scenes-judge';
const TIMES = [2.0, 2.6, 3.2, 3.8];
const CAP_USD = 1000;

/** The clip of a scene: the newest card, else the hero preview. */
export function cardClip(slug, lists) {
  const own = lists.filter((p) => p.startsWith(`lab/w-hx-b/shots/${slug}/`));
  const hits = own.filter((p) => /card.*\.mp4$/.test(p)).sort();
  const hero = own.filter((p) => /preview-hero\.mp4$/.test(p));
  const pick = hits.length ? hits : hero;
  if (pick.length === 0) throw new Error(`${slug}: no card clip held`);
  return pick[pick.length - 1];
}

/** Four frames of the rival's clip over the same two seconds. */
function rivalFrames(slug, clip, out) {
  fs.mkdirSync(out, { recursive: true });
  const src = path.join(out, `${slug}-rival.mp4`);
  fs.writeFileSync(src, Buffer.from(readHeld(ROOT, clip)));
  return TIMES.map((t, i) => {
    const f = path.join(out, `${slug}-rival-${i + 1}.jpg`);
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t),
      '-i', src, '-frames:v', '1', '-vf', 'scale=1280:720', f]);
    if (r.status !== 0) throw new Error(String(r.stderr));
    return { name: `rival-${i + 1}.jpg`, bytes: new Uint8Array(
      fs.readFileSync(f)) };
  });
}

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--id', '--round', '--seed'].includes(k)) a[k.slice(2)] = argv[++i];
    else throw new Error(`unknown argument ${k}`);
  }
  if (!a.id) throw new Error('--id names the scene');
  a.round = Number(a.round);
  return a;
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= path.join(DIR, 'jobs');
  const usage = await import('./lib/usage.mjs');
  const jd = usage.jobDir(process.env.MF_JOBS_ROOT, JOB);
  if (usage.readCap(jd) === null) usage.writeCap(jd, CAP_USD);
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const fl = await import('./lib/floor-run.mjs');
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { allLists, readList } = await import('./lib/references.mjs');
  const held = allLists(ROOT).flatMap((l) => readList(ROOT, l)
    .map((e) => e.path));
  const out = path.join(DIR, 'held', '_scene-pairs', a.id);
  const mine = await shootScenes(ROOT, [a.id], TIMES, out);
  const { text: system } = buildSystem('creative-director');
  const seat = fl.seatModel();
  const dir = path.join(DIR, 'scene-verdicts');
  fs.mkdirSync(dir, { recursive: true });
  const answers = path.join(dir, `${a.id}--r${a.round}.answers.txt`);
  const d = { shuffle: fl.shuffler(a.seed === undefined ? undefined
    : Number(a.seed)), now: () => new Date().toISOString(),
  judge: fl.checkedSeat(async ({ task, files }) => {
    const r = await usage.withUsage({ job: JOB, step: 'scene-judge',
      role: 'creative-director' }, () => claudeAsk({ model: seat, system,
      task, files }));
    fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
      + `${r.text}\n`);
    return r;
  }, seat) };
  const v = await m.marketingEffectPairJudge(d, { effect: a.id,
    round: a.round, rival: { id: 'horizonx', name: 'HorizonX',
      piece: 'card', url: `https://horizonx.so/explore/${a.id}` },
    ours: mine[a.id].map((f, i) => ({ name: `ours-${i + 1}.jpg`,
      bytes: new Uint8Array(fs.readFileSync(f)) })),
    theirs: rivalFrames(a.id, cardClip(a.id, held), out) });
  fs.writeFileSync(path.join(dir, `${a.id}--r${a.round}.json`),
    `${JSON.stringify(v, null, 1)}\n`);
  console.log(`${a.id} r${a.round}: ${v.outcome}; ours ${v.oursOverall}; `
    + `falls ${v.falls.map((x) => `${x.criterion} ${x.ours}<${x.floor}`)
      .join(', ') || 'none'}; USD ${v.costUsd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
