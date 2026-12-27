process.env.MF_USAGE_SERVICE ??= 'website';
// Mockup beat (LEDGER 4oa, 4nt): each of our mockups is drawn beside
// the rival's render of the same kind of piece and judged blind by the
// floor judge's seat (Claude, org/runtime.json, metered). Only pages
// whose captured stage actually rendered are judged; a spinner is no
// picture. The verdicts go to lab/w-gap-mockups/verdicts/<id>.json.
//   node --import tsx tools/mockup-beat.mjs --id hand --page hand-mockup
//     [--round 1] [--seed n]
import 'tsx';
import fs from 'node:fs';
import { holdJudged } from './lib/judge-held.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
const OUT = J('lab/w-gap-mockups');
const JOB = 'INT-mockup-beat';

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--id', '--page', '--round', '--seed'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  if (!a.id || !a.page) throw new Error('--id and --page are required');
  a.round = Number(a.round);
  return a;
}

/** The rival's stage cropped out of its editor capture. */
export function rivalStill(page, out) {
  const src = fs.readdirSync(J('lab')).filter((d) => d.startsWith('w-hx-d'))
    .map((d) => J('lab', d, 'shots/mockups', page, 'desktop.png'))
    .find((f) => fs.existsSync(f));
  if (!src) throw new Error(`no capture for ${page}`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-vf',
    'crop=402:440:369:75,scale=804:880', out]);
  return out;
}

/** Our mockup drawn in an open browser, which is closed whatever
 * happens: a browser left open keeps a failed run from ending. */
export async function drawStage({ browser, page }, id, pose) {
  try {
    return await page.evaluate(([i, q]) => globalThis.LIVE.shoot(i, q,
      804, 880), [id, pose]);
  } finally { await browser.close(); }
}

async function ours(id, out) {
  const { bundle, openPage } = await import(
    '../packages/mockup-studio/live/bundle.ts');
  const m = await import('../packages/mockup-studio/src/index.ts');
  const model = m.marketingModel(id);
  const p = m.marketingPose(model.poses[0]);
  const s = { tilt: p.tilt, turn: p.turn, lean: p.lean, zoom: p.zoom,
    perspective: p.perspective, mood: model.mood, frame: 'fill' };
  const url = await drawStage(await openPage(await bundle()), id, s);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  return out;
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-mockups/jobs');
  const { marketingMockupJudge } = await import(
    '../packages/mockup-studio/src/judge.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const dir = J('lab/w-gap-mockups/pairs', `${a.id}--r${a.round}`);
  fs.mkdirSync(dir, { recursive: true });
  const mine = await ours(a.id, path.join(dir, 'ours.png'));
  const theirs = rivalStill(a.page, path.join(dir, 'rival.png'));
  const file = (f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) });
  const judge = checkedSeat(async ({ task, files }) => {
    const r = await withUsage({ job: JOB, step: 'mockup-beat',
      role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system,
      task, files }));
    fs.appendFileSync(path.join(dir, 'answers.txt'),
      `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
    return { text: r.text, costUsd: r.costUsd, model: r.model };
  }, seat);
  const v = await marketingMockupJudge({ judge,
    talks: talkShelf(path.join(OUT, 'verdicts')),
    seats: judgeSeats({ job: JOB }), now: () => new Date()
    .toISOString(), shuffle: shuffler(a.seed === undefined ? undefined
    : Number(a.seed)) }, { mockup: a.id, round: a.round,
    rival: { id: 'horizonx', page: a.page,
      url: `https://horizonx.so/mockups/${a.page}` },
    ours: [file(mine)], theirs: [file(theirs)] });
  fs.mkdirSync(path.join(OUT, 'verdicts'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'verdicts', `${a.id}.json`),
    `${JSON.stringify(v, null, 1)}\n`);
  await holdJudged({ dir: path.join(OUT, 'verdicts'), job: JOB,
    kind: 'mockup', subject: a.id }, v.talk, judgeSeats({ job: JOB }));
  console.log(`${a.id} vs ${a.page} r${a.round}: ${v.outcome}; ours `
    + `${v.oursOverall}; falls ${v.falls.map((f) => `${f.criterion} `
      + `${f.ours}<${f.floor}`).join(', ') || 'none'}; USD ${v.costUsd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
