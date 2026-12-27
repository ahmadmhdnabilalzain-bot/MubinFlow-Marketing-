process.env.MF_USAGE_SERVICE ??= 'website';
// The cursor beat check (LEDGER 4oa, 4nh): each of our cursors is run
// beside the HorizonX cursor of the same name, both on the same pointer
// route in a real browser, and judged blind by the floor judge's seat
// (Claude Opus, org/runtime.json, metered), in the floor's own scale.
// The verdicts go to org/cursor-verdicts.json; our stills and the
// judge's answers to lab/w-gap-cursors/pairs/; the rival's stills to
// lab/w-gap-cursors/rivals/ (never committed; held by hash).
//   node --import tsx tools/cursors-beat.mjs [--cursor id] [--round 1]
//     [--seed n]
// MF_JOBS_ROOT defaults to lab/w-gap-cursors/jobs (job INT-cursors-beat).
import 'tsx';
import fs from 'node:fs';
import { holdJudged } from './lib/judge-held.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { fileVerdict } from './effects-beat.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const VERDICTS = J('org/cursor-verdicts.json');
export const PAIRS = J('org/cursor-pairs.json');
const JOB = 'INT-cursors-beat';
const SITE = 'https://horizonx.so/cursors';

export function readVerdicts() {
  return fs.existsSync(VERDICTS)
    ? JSON.parse(fs.readFileSync(VERDICTS, 'utf8'))
    : { ledger: ['4oa', '4nh'], verdicts: [] };
}
export { fileVerdict };

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--cursor', '--round', '--seed'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  return a;
}

/** The rival's address for a pair: the page of the same name. */
export const rivalUrl = (p) => `${SITE}/${p.rival ?? p.cursor}`;

const bytesOf = (dir, names) => names.map((n) => ({ name: n,
  bytes: new Uint8Array(fs.readFileSync(path.join(dir, n))) }));

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-gap-cursors/jobs');
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { shootRival, shootOurs } = await import('./lib/cursor-shoot.mjs');
  const { bundle } = await import(
    '../packages/cursor-library/live/bundle.ts');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const cfg = JSON.parse(fs.readFileSync(PAIRS, 'utf8'));
  const pairs = cfg.pairs.filter((p) => !a.cursor || p.cursor === a.cursor);
  if (!pairs.length) throw new Error('no pair matches');
  const js = await bundle();
  for (const p of pairs) {
    const dir = J('lab/w-gap-cursors/pairs', `${p.cursor}--r${a.round}`);
    const rdir = J('lab/w-gap-cursors/rivals');
    const mine = await shootOurs(js, p, dir, 'ours');
    const theirs = await shootRival(rivalUrl(p), rdir,
      `${p.cursor}-r${a.round}`, p.route);
    const answers = path.join(dir, 'answers.txt');
    const d = { talks: talkShelf(path.dirname(VERDICTS)),
      seats: judgeSeats({ job: JOB }),
      shuffle: shuffler(a.seed === undefined ? undefined
      : Number(a.seed)), now: () => new Date().toISOString(),
    judge: checkedSeat(async ({ task, files }) => {
      const r = await withUsage({ job: JOB, step: 'cursor-beat',
        role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
          model: seat,
        system, task, files }));
      fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
        + `${r.text}\n`);
      return { text: r.text, costUsd: r.costUsd, model: r.model };
    }, seat) };
    const v = await m.marketingEffectPairJudge(d, { effect: p.cursor,
      round: a.round, rival: { id: 'horizonx', name: 'HorizonX',
        piece: p.cursor, url: rivalUrl(p) },
      ours: bytesOf(dir, mine), theirs: bytesOf(rdir, theirs) });
    fs.writeFileSync(VERDICTS, `${JSON.stringify(fileVerdict(
      readVerdicts(), v), null, 1)}\n`);
    await holdJudged({ dir: path.dirname(VERDICTS), job: JOB, kind: 'cursor',
      subject: p.cursor }, v.talk, d.seats);
    console.log(`${p.cursor} r${a.round}: ${v.outcome}; ours `
      + `${v.oursOverall} originality ${v.oursOriginality} vs `
      + `${v.rivalOriginality}; falls ${v.falls.map((f) =>
        `${f.criterion} ${f.ours}<${f.floor}`).join(', ') || 'none'}; `
      + `USD ${v.costUsd}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
