// The floor gate (LEDGER 4mg): our picture or page beside live captures
// of three floor sites of its sector, judged blind by the creative
// director's seat (Claude Opus, the model of org/runtime.json; LEDGER
// 4na, 4nb), which reads the captures as images (a film as six stills),
// metered through the usage gateway.
// The verdict is written for `visual-flow.mjs floor`; the captures live
// in a temporary folder that is removed, never committed.
//   node --import tsx tools/floor-gate.mjs --kind pictures --job INT-x
//     --subject <concept id> --sector "<the client's sector>" --round 1
//     --ours a.png [b.png ...] --out verdict.json [--seed n]
//   node --import tsx tools/floor-gate.mjs --kind page --job INT-x
//     --subject v<n> --sector "..." --round 1 --ours-url <http://...>
//     (a page served on this machine; or --ours-dir <capture folder>)
//     --out verdict.json [--seed n]
// MF_JOBS_ROOT names the jobs folder; the job's order file holds the
// cap. Exit code 3 when the work goes back or is held, 0 when it passes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  captureFiles, checkedSeat, seatModel, shuffler, stillFiles,
} from './lib/floor-run.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function parseArgs(argv) {
  const a = { ours: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ours') {
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        a.ours.push(argv[++i]);
      }
    } else if (['--kind', '--job', '--subject', '--sector', '--round',
      '--ours-url', '--ours-dir', '--out', '--seed'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ['kind', 'job', 'subject', 'sector', 'out']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  if (!['pictures', 'page'].includes(a.kind)) {
    throw new Error('--kind is pictures or page');
  }
  return a;
}

async function oursOf(a, tmp, cap) {
  if (a.kind === 'pictures') {
    if (a.ours.length === 0) throw new Error('--ours names the pictures');
    return stillFiles(a.ours);
  }
  if (a['ours-dir']) return captureFiles(a['ours-dir']);
  if (!a['ours-url']) throw new Error('a page needs --ours-url or '
    + '--ours-dir');
  return cap(a['ours-url'], path.join(tmp, 'ours'), true);
}

/** Captures a page into `out`, with a film, and reads it. */
async function capturePage(url, out, local) {
  const { capture } = await import('../packages/web-capture/src/index.ts');
  const r = await capture(url, { out, video: true,
    ...(local ? { allowLocal: true } : {}) });
  if (!r.ok) throw new Error(`capture of ${url}: ${r.status}: ${r.why}`);
  return captureFiles(out);
}

async function main(argv) {
  const a = parseArgs(argv);
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const { text: system } = buildSystem('creative-director');
  const seat = seatModel();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-gate-'));
  try {
    const ours = await oursOf(a, tmp, capturePage);
    let n = 0;
    const d = { shuffle: shuffler(a.seed === undefined ? undefined
      : Number(a.seed)), now: () => new Date().toISOString(),
    capture: (url) => capturePage(url, path.join(tmp, `site-${n++}`)),
    judge: async ({ task, files }) => {
      const r = await withUsage({ job: a.job, step: 'floor-gate',
        role: 'creative-director' }, () => claudeAsk({ model: seat,
        system, task, files }));
      // Every answer is filed beside the verdict, as the judge said it.
      fs.appendFileSync(`${a.out}.answers.txt`,
        `--- ${r.model}, USD ${r.costUsd}\n${r.text}\n`);
      return { text: r.text, costUsd: r.costUsd, model: r.model };
    } };
    d.judge = checkedSeat(d.judge, seat);
    const v = await m.marketingFloorJudge(d, { job: a.job, kind: a.kind,
      subject: a.subject, round: Number(a.round ?? 1),
      sector: a.sector, ours, guidelines: m.marketingFloorGuidelinesInUse(
        (await import('../packages/contract/src/index.ts'))
          .marketingFloorSectorOf(a.sector) ?? 'all', a.kind, root) });
    fs.writeFileSync(a.out, JSON.stringify(v, null, 2) + '\n');
    console.log(`floor gate ${a.kind} ${a.subject} round ${v.round}: `
      + `${v.outcome}; ours ${v.oursOverall}, floor median ${v.median}; `
      + `cost USD ${v.costUsd}`);
    for (const f of v.falls) {
      console.log(`  falls short: ${f.criterion} ${f.ours} < ${f.floor}`);
    }
    if (v.outcome !== 'pass') process.exitCode = 3;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
