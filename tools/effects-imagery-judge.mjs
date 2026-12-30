process.env.MF_USAGE_SERVICE ??= 'website';
// Re-judges the effects that lost the beat check after their imagery
// was lifted (LEDGER 4ns, 4nt): ours is shot from the demo page, the
// rival's pictures are the held ones of the earlier round, and the
// existing effects judge (Claude, metered) is run several times per
// pair. A win counts only if every run wins (the pair's median per
// aspect is filed beside it). Verdicts: lab/w-effects-imagery/
// verdicts.json; pictures: lab/w-effects-imagery/pairs/<pair>/.
//   node --import tsx tools/effects-imagery-judge.mjs [--effect e]
//     [--piece key] [--runs 3] [--first-round 6]
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import { holdJudged } from './lib/judge-held.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { readHeld } from './lib/references.mjs';
import { verdictCounts } from './lib/verdict-void.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:picture-place'];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const OUT = J('lab/w-effects-imagery');
export const VERDICTS = path.join(OUT, 'verdicts.json');
export const JUDGE_CAP_USD = 10;
const JOB = 'INT-effects-imagery-judge';
const BEFORE_ROUND = 5;

export const median = (xs) => {
  const v = xs.filter((x) => typeof x === 'number')
    .sort((a, b) => a - b);
  if (v.length === 0) return null;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** Per-aspect medians over runs, for ours and for the rival. */
export function medians(verdicts) {
  const keys = Object.keys(verdicts[0].ours);
  const at = (side) => Object.fromEntries([...keys.map((k) => [k,
    median(verdicts.map((v) => v[side][k]))]),
  ['originality', median(verdicts.map((v) => (side === 'ours'
    ? v.oursOriginality : v.rivalOriginality)))]]);
  return { ours: at('ours'), rival: at('rivalScores') };
}

/** True when no median of ours falls below the rival's. */
export function ahead(verdicts) {
  const m = medians(verdicts);
  return Object.keys(m.ours).every((k) => m.ours[k] === null
    || m.rival[k] === null || m.ours[k] >= m.rival[k]);
}

/** A pair holds a win only if every run won and no median falls
 * below the rival's. */
export function holds(verdicts) {
  return verdicts.every((v) => v.outcome === 'win' && verdictCounts(v))
    && ahead(verdicts);
}

export function parseArgs(argv) {
  const a = { runs: 3, firstRound: 6 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--effect', '--piece', '--runs', '--first-round',
      '--words'].includes(k)) {
      a[k.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())]
        = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.runs = Number(a.runs); a.firstRound = Number(a.firstRound);
  return a;
}

const readOut = () => fs.existsSync(VERDICTS)
  ? JSON.parse(fs.readFileSync(VERDICTS, 'utf8')) : { runs: [] };

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= path.join(OUT, 'jobs');
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const usage = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { shootPiece } = await import('./lib/effects-shoot.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  usage.writeCap(jobHome(process.env.MF_JOBS_ROOT, JOB),
    JUDGE_CAP_USD);
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const cfg = JSON.parse(fs.readFileSync(J('org/design-rivals.json'),
    'utf8'));
  const lost = JSON.parse(fs.readFileSync(J('lab/w-effects-imagery/'
    + 'lost-pairs.json'), 'utf8'));
  const rec = readOut();
  for (const p of lost.filter((q) => (!a.effect || q.effect === a.effect)
    && (!a.piece || q.piece === a.piece))) {
    const rival = cfg.rivals.find((r) => r.id === p.rival);
    const piece = rival.pages.find((g) => g.key === p.piece);
    const name = `${p.effect}--${rival.id}--${piece.key}`;
    const dir = path.join(OUT, 'pairs', name);
    const held = J('lab/w-effects-beat/pairs', `${name}--r${BEFORE_ROUND}`);
    const demo = pathToFileURL(J('packages/site-shaders/demo',
      `${p.effect}.measure.html`)).href;
    const mine = await shootPiece({ url: demo, out: dir, key: 'ours',
      ours: true, clip: piece.clip, dsf: piece.dsf, waitMs: 6000 });
    const theirs = fs.readdirSync(held).filter((f) => /^rival-\d/.test(f))
      .sort();
    const bytes = (d, ns) => ns.map((n) => ({ name: n,
      bytes: new Uint8Array(readHeld(root, path.join(d, n))) }));
    const run = [];
    for (let r = 0; r < a.runs; r++) {
      const round = a.firstRound + r;
      const answers = path.join(dir, `answers-r${round}.txt`);
      const d = { shuffle: shuffler(round * 7 + r), now: () =>
        new Date().toISOString(),
      judge: checkedSeat(async ({ task, files }) => {
        const x = await usage.withUsage({ actions: ACTIONS,
          job: JOB, step: 'imagery-judge',
          role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
            model: seat,
          system, task, files }));
        fs.appendFileSync(answers, `--- ${x.model}, USD ${x.costUsd}\n`
          + `${x.text}\n`);
        return { text: x.text, costUsd: x.costUsd, model: x.model };
      }, seat) };
      const v = await m.marketingEffectPairJudge(d, { effect: p.effect,
        round, rival: { id: rival.id, name: rival.name, piece: piece.key,
          url: piece.url },
        ours: bytes(dir, mine), theirs: bytes(held, theirs) });
      run.push(v);
      console.log(`${name} r${round}: ${v.outcome}; ours ${v.oursOverall}`
        + ` falls ${v.falls.map((f) => f.criterion).join(',') || 'none'}`
        + `; USD ${v.costUsd}`);
    }
    // the runs are one verdict of the talk: the piece held, or not
    const talk = await m.marketingFloorTalk({ talks: talkShelf(OUT),
      seats: judgeSeats({ job: JOB }) }, {
      id: `pair:${p.effect}:${rival.id}`, maker: 'web-developer',
      open: holds(run) ? null : 'the piece does not hold against theirs',
      version: `round ${a.firstRound + a.runs - 1}`,
      words: run.at(-1)?.reasons.verdict.join(' '), made: a.words,
      at: new Date().toISOString() });
    await holdJudged({ dir: OUT, job: JOB, kind: 'imagery', subject: p.effect },
      talk, judgeSeats({ job: JOB }));
    rec.runs = rec.runs.filter((x) => x.pair !== name);
    rec.runs.push({ pair: name, runs: run, medians: medians(run),
      ahead: ahead(run), holds: holds(run) });
    fs.writeFileSync(VERDICTS, `${JSON.stringify(rec, null, 1)}\n`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
