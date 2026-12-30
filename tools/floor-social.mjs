process.env.MF_USAGE_SERVICE ??= 'social-content';
// The social floor gate (LEDGER 4mg, 4nt): our feed pictures beside the
// social rivals' own feed pictures, judged blind by the creative
// director's seat (Claude, metered through the usage gateway).
//   node --import tsx tools/floor-social.mjs --job INT-x --subject s
//     --ours a.jpg b.jpg c.jpg --rivals r1.jpg r2.jpg r3.jpg
//     --business "Bright Smile Dental" --copy "the post's words"
//     --piece piece.json --brief brief.json --lang en|ar
//     [--kind post|story|ad] --out verdict.json [--seed n] [--runs 3]
// The creative director's rubric (LEDGER 4oh, tools/cd-judge.mjs) is
// applied to ours as well: the verdict passes only when ours is at or
// above the best rival on every point, the rubric is 80 or more after
// its deductions, and every picture fits the business.
// Before any score, the seat is asked whether each of our pictures shows
// the business named (LEDGER 4og); one "no" fails the verdict outright.
// With --runs n the judge is asked n times (a different blind order
// each) and the verdict is the median of each point.
// The rival pictures are crops of their real posts, held out of git.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aggregate, parseScores, taskOf } from './lib/floor-social.mjs';
import {
  ensureReferences, evidencePictures,
} from './lib/ensure-references.mjs';
import { checkedSeat, seatModel, shuffler, stillFiles }
  from './lib/floor-run.mjs';
import { evidenceNow, referencesOf } from './lib/visual-floor.mjs';
import { splitRefused } from './lib/refused.mjs';
import { misfits, pictureFit } from './lib/picture-fit.mjs';
import { judgeCd, readBrief, readPiece } from './lib/cd-judge.mjs';
import { orderAsk } from './lib/order-context.mjs';
import { paidPlace } from './lib/bought-place.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:caption', 'judge:carousel'];

// the service the pool prefix of these judge calls names (4vc)
const SERVICE = 'social-content';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

export function parseArgs(argv) {
  const a = { ours: [], rivals: [], copy: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--ours' || k === '--rivals' || k === '--copy') {
      const to = k === '--ours' ? a.ours : k === '--copy' ? a.copy
        : a.rivals;
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        to.push(argv[++i]);
      }
    } else if (['--job', '--subject', '--out', '--seed', '--runs',
      '--business', '--kind', '--lang', '--piece', '--brief', '--order']
      .includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  if (a.runs !== undefined && !(Number(a.runs) >= 1)) {
    throw new Error('--runs is a number from 1');
  }
  for (const k of ['job', 'subject', 'out', 'business', 'piece',
    'brief']) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  a.kind ??= 'post';
  a.lang ??= 'en';
  if (!['post', 'story', 'ad'].includes(a.kind)) {
    throw new Error('--kind is post, story or ad');
  }
  if (!['en', 'ar'].includes(a.lang)) throw new Error('--lang is en or ar');
  if (a.copy.length !== 1 && a.copy.length !== a.ours.length) {
    throw new Error('--copy is once for all, or once per --ours picture');
  }
  if (!a.ours.length || a.rivals.length < 2) {
    throw new Error('--ours and at least two --rivals are required');
  }
  return a;
}

/** Candidates in blind order: files named by letter and view only. */
export function panel(a, shuffle) {
  const sets = [{ who: 'ours', paths: a.ours },
    ...a.rivals.map((p) => ({ who: p, paths: [p] }))];
  return shuffle(sets).map((s, i) => ({ who: s.who,
    files: stillFiles(s.paths).files.map((f, k) => ({ ...f,
      name: `${'ABCD'[i]}-picture${k + 1}${path.extname(f.name)}` })) }));
}

async function once(a, i, seat, claudeAsk) {
  const { withUsage } = await import('./lib/usage.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const order = panel(a, shuffler(a.seed === undefined ? undefined
    : Number(a.seed) + i));
  const r = await withUsage({ actions: ACTIONS,
    job: a.job, step: 'floor-social',
    role: 'creative-director', service: SERVICE }, () => claudeAsk({
      channel: 'floor-judge', 
    model: seat, system: buildSystem('creative-director').text,
    task: taskOf(order), files: order.flatMap((e) => e.files) }));
  if (r.model !== seat) throw new Error(`seat ${seat}, got ${r.model}`);
  fs.appendFileSync(`${a.out}.answers.txt`, `--- run ${i + 1}\n${r.text}\n`);
  const j = parseScores(r.text, 'ABCD'.slice(0, order.length).split(''));
  const at = (w) => j['ABCD'[order.findIndex((e) => e.who === w)]];
  return { ours: at('ours'), rivals: a.rivals.map((p) => at(p)),
    costUsd: r.costUsd };
}

export async function main(argv) {
  const a = parseArgs(argv);
  paidPlace(a.out);
  const rel = (p) => path.relative(root, path.resolve(p))
    .split(path.sep).join('/');
  const pictures = [...new Set([
    ...evidencePictures(evidenceNow(), referencesOf('post'), root),
    ...a.rivals.map(rel)])];
  const { reach, refused } = splitRefused(pictures);
  for (const r of refused) console.log(`refused at source: ${r.path} `
    + `(${r.date}, ${r.reason})`);
  await ensureReferences({ pack: ['creative-director'],
    guidelines: true, evidence: true, pictures: reach });
  const { claudeAsk: raw } = await import('./lib/claude-ask.mjs');
  const claudeAsk = orderAsk(raw, a.order);
  const seat = seatModel();
  const { withUsage } = await import('./lib/usage.mjs');
  const { buildSystem } = await import('./media-review.mjs');
  const fit = await pictureFit({ business: a.business, copy: a.copy,
    files: a.ours, copies: a.copy,
    ask: async (task, f) => (await withUsage({ actions: ACTIONS,
      job: a.job,
      step: 'picture-fit', role: 'creative-director',
      service: SERVICE }, () => claudeAsk({ channel: 'floor-judge',
      model: seat, system: buildSystem('creative-director').text, task,
      files: stillFiles([f]).files }))).text });
  if (misfits(fit).length) {
    fs.writeFileSync(a.out, JSON.stringify({ job: a.job,
      subject: a.subject, judge: seat, outcome: 'fail',
      reason: 'a picture does not show the business', fit }, null, 2)
      + '\n');
    console.log(`social floor ${a.subject}: FAIL, picture does not show `
      + `${a.business}`);
    for (const m of misfits(fit)) console.log(`  ${m}`);
    process.exitCode = 3;
    return;
  }
  const runs = [];
  for (let i = 0; i < Number(a.runs ?? 1); i++) {
    runs.push(await once(a, i, seat, claudeAsk));
  }
  const cd = await judgeCd({ kind: a.kind, lang: a.lang, judge: seat,
    piece: readPiece(a.piece), brief: readBrief(a.brief),
    runs: Number(a.runs ?? 1), files: stillFiles(a.ours).files,
    ask: async (task, files) => (await withUsage({ actions: ACTIONS,
      job: a.job,
      step: 'cd-judge', role: 'creative-director',
      service: SERVICE }, () => claudeAsk({ channel: 'floor-judge',
      model: seat, system: buildSystem('creative-director').text, task,
      files }))) });
  const floor = aggregate(runs);
  const v = { job: a.job, subject: a.subject, judge: seat, fit,
    costUsd: runs.reduce((t, r) => t + r.costUsd, 0) + cd.costUsd,
    ...floor, outcome: floor.outcome === 'pass' && cd.pass ? 'pass'
      : 'back',
    at: new Date().toISOString(), cd,
    each: runs.map(({ ours, rivals }) => ({ ours, rivals })) };
  fs.writeFileSync(a.out, JSON.stringify(v, null, 2) + '\n');
  console.log(`social floor ${a.subject} (median of ${v.runs}): `
    + `${v.outcome}; ours ${JSON.stringify(v.ours)}; best `
    + JSON.stringify(v.best));
  for (const f of v.falls) console.log(`  falls short: ${f.criterion} `
    + `${f.ours} < ${f.floor}`);
  console.log(`  creative director: ${cd.pass ? 'pass' : 'FAIL'}, total `
    + `${cd.math.total}`);
  for (const d of cd.math.deductions) console.log(`    -${d.points}: `
    + d.why);
  for (const h of cd.math.hardFails) console.log(`    hard fail: ${h}`);
  if (v.outcome !== 'pass') process.exitCode = 3;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
