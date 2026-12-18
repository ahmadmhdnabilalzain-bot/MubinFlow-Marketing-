// Judges our page beside HorizonX's capture of the same page (LEDGER
// 4oa, brief w-gap): the pair judge of packages/marketing (the floor
// judge's own scale, blind, random order, the creative director's seat,
// metered) sees two stills of ours and two of theirs, cut from the
// recorded stage. Their stills stay in the temp folder (4mg); ours and
// the verdict go to lab/w-gap-image-fx/.
//   node --import tsx packages/image-effects/live/beat.mjs <slug ...>
//     [--round n] [--seed n] [--source portrait|dunes|bottle]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readPicture } from './image.mjs';
import { sourceFor } from './sources-map.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');
const J = (...p) => path.join(root, ...p);
const LAB = J('lab/w-gap-image-fx');
const JOB = 'INT-image-fx-beat';
const SOURCES = { portrait: 'portrait', dunes: 'dunes', bottle: 'bottle' };

/** Two stills of the recorded stage, cut from the rival's webm. */
export function theirStills(slug, out) {
  const dir = J('lab/w-hx-d/shots/textures', slug);
  const film = path.join(dir, 'motion.webm');
  const dur = Number(execFileSync('ffprobe', ['-v', 'error',
    '-show_entries', 'format=duration', '-of', 'csv=p=0', film])
    .toString());
  const files = [];
  for (const [i, k] of [0.6, 0.68].entries()) {
    const f = path.join(out, `theirs-${i + 1}.png`);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(dur * k),
      '-i', film, '-frames:v', '1', '-vf', 'crop=436:520:277:10', f]);
    files.push(f);
  }
  return files;
}

const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f))
  .digest('hex');

async function ours(slug, source, dir) {
  const m = await import('../src/index.ts');
  const pic = readPicture(J('lab/w-gap-image-fx/src', `${source}.jpg`));
  const src = m.marketingFromRgba8(pic.width, pic.height, pic.rgba);
  const look = m.marketingLook(slug);
  const anim = look.choices.some((c) => c.key === 'animate');
  const over = anim ? { choices: { animate: 'on' } } : {};
  const files = [];
  for (const [i, t] of [0, 2].entries()) {
    const r = m.marketingRender(slug, src, over, t);
    const f = path.join(dir, `ours-${i + 1}.png`);
    fs.writeFileSync(f, m.marketingPng(r.raster));
    files.push(f);
  }
  return files;
}

export async function judge(slug, o) {
  const dir = path.join(LAB, 'pairs', slug);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `fx-${slug}-`));
  const mine = await ours(slug, o.source, dir);
  const theirs = theirStills(slug, tmp);
  const { ensureReferences } = await import(
    '../../../tools/lib/ensure-references.mjs');
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-image-fx/jobs');
  const m = await import('../../marketing/src/marketing/index.ts');
  const { withUsage } = await import('../../../tools/lib/usage.mjs');
  const { claudeAsk } = await import('../../../tools/lib/claude-ask.mjs');
  const { buildSystem } = await import('../../../tools/media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    '../../../tools/lib/floor-run.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const bytes = (fs0) => fs0.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) }));
  const answers = path.join(dir, `answers-r${o.round}.txt`);
  const deps = { shuffle: shuffler(o.seed), now: () => new Date()
    .toISOString(),
  judge: checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: JOB, step: 'image-fx-beat',
      role: 'creative-director' }, () => claudeAsk({ model: seat, system,
      task, files }));
    fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
      + `${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat) };
  const v = await m.marketingEffectPairJudge(deps, { effect: slug,
    round: o.round, rival: { id: 'horizonx', name: 'HorizonX',
      piece: slug, url: `https://horizonx.so/textures/${slug}` },
    ours: bytes(mine), theirs: bytes(theirs) });
  const rec = { ...v, source: o.source, oursSha: mine.map(sha),
    theirsSha: theirs.map(sha), family: o.family ?? null };
  const vdir = path.join(LAB, 'verdicts');
  fs.mkdirSync(vdir, { recursive: true });
  const file = path.join(vdir, `${slug}.json`);
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,
    'utf8')) : { slug, rounds: [] };
  prev.rounds = [...prev.rounds.filter((r) => r.round !== o.round), rec]
    .sort((a, b) => a.round - b.round);
  fs.writeFileSync(file, `${JSON.stringify(prev, null, 1)}\n`);
  fs.rmSync(tmp, { recursive: true, force: true });
  return rec;
}

export async function main(argv) {
  const o = { round: 1, source: null, slugs: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--round', '--seed', '--source', '--family'].includes(k)) {
      o[k.slice(2)] = argv[++i];
    } else o.slugs.push(k);
  }
  o.round = Number(o.round);
  if (o.seed !== undefined) o.seed = Number(o.seed);
  if (o.source && !SOURCES[o.source]) throw new Error(`source ${o.source}`);
  for (const slug of o.slugs) {
    const v = await judge(slug, { ...o, source: o.source ?? sourceFor(slug) });
    console.log(`${slug} r${o.round}: ${v.outcome}; ours ${v.oursOverall} `
      + `orig ${v.oursOriginality} vs ${v.rivalOriginality}; falls `
      + `${v.falls.map((f) => `${f.criterion} ${f.ours}<${f.floor}`)
        .join(', ') || 'none'}; USD ${v.costUsd}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
