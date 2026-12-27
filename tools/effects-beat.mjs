process.env.MF_USAGE_SERVICE ??= 'website';
// The beat check (LEDGER 4nh, 4ng): each live effect of
// packages/site-shaders is captured beside a rival's nearest piece
// (org/design-rivals.json) and judged blind by the floor judge's seat
// (Claude Opus, org/runtime.json, metered), in the floor's own scale.
// The verdicts go to org/effects-verdicts.json; the pictures and the
// judge's answers to lab/w-effects-beat/pairs/.
//   node --import tsx tools/effects-beat.mjs [--effect orb] [--piece key]
//     [--round 1] [--seed n]
// MF_JOBS_ROOT defaults to lab/w-effects-beat/jobs (job INT-effects-beat).
import 'tsx';
import fs from 'node:fs';
import { holdJudged } from './lib/judge-held.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { readHeld } from './lib/references.mjs';
import { countingVerdicts } from './lib/verdict-void.mjs';
import { misfits, pictureFit } from './lib/picture-fit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const J = (...p) => path.join(root, ...p);
export const VERDICTS = J('org/effects-verdicts.json');
export const RIVALS = J('org/design-rivals.json');
const JOB = 'INT-effects-beat';
const SERVICE = 'website';

/** The files of a piece as the judge's input. */
const bytesOf = (dir, names) => names.map((n) => ({ name: n,
  bytes: new Uint8Array(readHeld(root, path.join(dir, n))) }));

export function readVerdicts() {
  return fs.existsSync(VERDICTS)
    ? JSON.parse(fs.readFileSync(VERDICTS, 'utf8'))
    : { ledger: ['4ng', '4nh'], verdicts: [] };
}

/** Picture fit (LEDGER 4og) of a pair's own pictures, asked before any
 * score: { fit, lines }; `lines` are the misfits, and any fails the
 * pair. The business and copy are the pair's, else the file's `fit`.
 * `ask(task, name)` returns the seat's answer text. */
export async function effectFit({ pair, cfg, names, ask }) {
  const f = { ...cfg.fit, ...pair };
  const fit = await pictureFit({ business: f.business, copy: f.copy,
    files: names, ask });
  return { fit, lines: misfits(fit) };
}

/** The pairs whose latest verdict that counts (LEDGER 4op) is a win;
 * a verdict made before the cut, or undated, is history only. */
export function wonPairs(rec) {
  const latest = new Map();
  for (const v of [...countingVerdicts(rec.verdicts)]
    .sort((a, b) => a.round - b.round)) {
    latest.set(`${v.effect}|${v.rival.id}|${v.rival.piece}`, v);
  }
  return [...latest.entries()].filter(([, v]) => v.outcome === 'win')
    .map(([k]) => k);
}

/** Files a verdict: replaces the same pair and round, else appends. */
export function fileVerdict(rec, v) {
  const same = (x) => x.effect === v.effect && x.round === v.round
    && x.rival.id === v.rival.id && x.rival.piece === v.rival.piece;
  const at = rec.verdicts.findIndex(same);
  if (at >= 0) rec.verdicts[at] = v; else rec.verdicts.push(v);
  rec.verdicts.sort((a, b) => a.effect.localeCompare(b.effect)
    || a.rival.id.localeCompare(b.rival.id)
    || a.rival.piece.localeCompare(b.rival.piece) || a.round - b.round);
  return rec;
}

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--effect', '--piece', '--round', '--seed'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  a.round = Number(a.round);
  return a;
}

export async function main(argv) {
  const a = parseArgs(argv);
  await ensureReferences({ pack: ['creative-director'] });
  process.env.MF_JOBS_ROOT ??= J('lab/w-effects-beat/jobs');
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { shootPiece } = await import('./lib/effects-shoot.mjs');
  const { seatModel, checkedSeat, shuffler } = await import(
    './lib/floor-run.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const cfg = JSON.parse(fs.readFileSync(RIVALS, 'utf8'));
  const rec = readVerdicts();
  const pairs = cfg.pairs.filter((p) => (!a.effect || p.effect === a.effect)
    && (!a.piece || p.piece === a.piece));
  if (pairs.length === 0) throw new Error('no pair matches');
  for (const p of pairs) {
    const rival = cfg.rivals.find((r) => r.id === p.rival);
    const piece = rival.pages.find((g) => g.key === p.piece);
    const dir = J('lab/w-effects-beat/pairs',
      `${p.effect}--${rival.id}--${piece.key}--r${a.round}`);
    const demo = pathToFileURL(J('packages/site-shaders/demo',
      `${p.effect}.measure.html`)).href;
    const mine = await shootPiece({ url: demo, out: dir, key: 'ours',
      ours: true, clip: piece.clip, dsf: piece.dsf, waitMs: 6000 });
    const theirs = await shootPiece({ url: piece.url, out: dir,
      key: 'rival', clip: piece.clip, dsf: piece.dsf,
      waitMs: piece.waitMs });
    const answers = path.join(dir, 'answers.txt');
    const d = { talks: talkShelf(path.dirname(VERDICTS)),
      seats: judgeSeats({ job: JOB }),
      shuffle: shuffler(a.seed === undefined ? undefined
      : Number(a.seed)), now: () => new Date().toISOString(),
    judge: checkedSeat(async ({ task, files }) => {
      const r = await withUsage({ job: JOB, step: 'beat-check',
        role: 'creative-director', service: SERVICE }, () => claudeAsk({
          channel: 'pair-judge', 
        model: seat, system, task, files }));
      fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
        + `${r.text}\n`);
      return { text: r.text, costUsd: r.costUsd, model: r.model };
    }, seat) };
    const ours = bytesOf(dir, mine);
    const { lines } = await effectFit({ pair: p, cfg, names: mine,
      ask: async (task, n) => (await d.judge({ task, files:
        ours.filter((x) => x.name === n) })).text });
    if (lines.length > 0) {
      console.log(`${p.effect} vs ${rival.id}/${piece.key} r${a.round}: `
        + `FAIL picture fit, not scored: ${lines.join('; ')}`);
      process.exitCode = 3;
      continue;
    }
    const v = await m.marketingEffectPairJudge(d, { job: JOB,
      effect: p.effect,
      round: a.round, rival: { id: rival.id, name: rival.name,
        piece: piece.key, url: piece.url },
      ours, theirs: bytesOf(dir, theirs) });
    fs.writeFileSync(VERDICTS, `${JSON.stringify(fileVerdict(
      readVerdicts(), v), null, 1)}\n`);
    await holdJudged({ dir: path.dirname(VERDICTS), job: JOB, kind: 'effect',
      subject: p.effect }, v.talk, d.seats);
    console.log(`${p.effect} vs ${rival.id}/${piece.key} r${a.round}: `
      + `${v.outcome}; ours ${v.oursOverall} originality `
      + `${v.oursOriginality} vs ${v.rivalOriginality}; falls `
      + `${v.falls.map((f) => `${f.criterion} ${f.ours}<${f.floor}`)
        .join(', ') || 'none'}; USD ${v.costUsd}; pairs won that count `
      + `${wonPairs(readVerdicts()).length}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
