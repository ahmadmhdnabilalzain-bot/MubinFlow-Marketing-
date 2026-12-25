process.env.MF_USAGE_SERVICE ??= 'website';
// Judges one of our 3D props beside its HorizonX capture (LEDGER 4oa,
// 4nt, 4oe): the two pictures go blind and in a random order to the
// floor judge's seat (Claude, org/runtime.json, metered, no cap: 4nd,
// 4of), scored 0 to 10 on the floor's own points; the prop wins only
// when code, not the judge, finds no point and no summary short of the
// rival's (marketingFloorCompare, the margin of org/floor-margin.json).
//   node --import tsx tools/props-judge.mjs --id <prop> [--round 1]
//     [--seed n]
// Ours: lab/w-gap-props/held/<id>/judge.jpg (props-3d.mjs judge-shots).
// Theirs: the viewer of the capture, cut from the desktop shot held in
// the references clone. The verdict goes to
// lab/w-gap-props/verdicts/<id>--r<round>.json, the answers beside it.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import { readHeld } from './lib/references.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:picture-product'];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIR = path.join(ROOT, 'lab', 'w-gap-props');
const JOB = 'INT-props-judge';
export const POINTS = ['colour', 'layout', 'imagery'];
const CAP_USD = 1000;

/** The task: two pictures of a 3D model, blind, and the form. */
export function judgeTask(names, subject, page = false) {
  const form = [...POINTS, 'originality'].map((p) => `"${p}": n`)
    .concat('"whole": true or false').join(', ');
  const what = page ? `the first screen of a web page that offers ${subject}`
    : `a 3D model of ${subject}`;
  return [`Two pictures of ${what}, unlabelled; you are `
    + `not told whose either is. Files: A: ${names.A}. B: ${names.B}.`,
  page ? 'Score each from 0 to 10 on: colour (palette and how it '
    + 'combines), layout (composition, hierarchy, how well it lets a '
    + 'visitor browse, search, preview and download), imagery (quality '
    + 'of the pictures and polish of the finish), and originality (how '
    + 'far it goes beyond what is common). Judge only what you see and '
    + 'use the whole scale: a good piece is 7, an award-winning one 9. '
    + 'whole is true when the screen is complete: not blank, not cropped, '
    + 'nothing covering it. '
    + `Reply with one JSON object only: {"A": {${form}, "reason": "one or `
    + 'two sentences"}, "B": {...}, "verdict": "one sentence on which is '
    + 'better and why"}.'
    : 'Score each from 0 to 10 on: colour (the colour and material look: '
    + 'believable paint, wood, metal, wear), layout (the form: silhouette, '
    + 'proportion, how well it reads as the object, composition in the '
    + 'frame), imagery (the quality of the model as rendered: surface '
    + 'detail, finish, realism, no faceting or flat shading), and '
    + 'originality (how far it goes beyond what is common). Judge only '
    + 'what you see and use the whole scale: a good piece is 7, an '
    + 'award-winning one 9. Reply with one JSON object only: '
    + 'whole is true only when the whole object is in the frame, uncropped '
    + 'and with nothing covering it. '
    + `{"A": {${form}, "reason": "one or two sentences"}, "B": {...}, `
    + '"verdict": "one sentence on which is better and why"}.'].join('\n');
}

/** The answer, read; throws on a missing or out-of-range score. */
export function parseAnswer(text) {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('props judge: the answer had no scores');
  const j = JSON.parse(m[0]);
  for (const l of ['A', 'B']) {
    for (const p of [...POINTS, 'originality']) {
      const v = j[l]?.[p];
      if (!(typeof v === 'number' && v >= 0 && v <= 10)) {
        throw new Error(`props judge: ${l}.${p} is missing or not 0 to 10`);
      }
    }
    if (typeof j[l].whole !== 'boolean') {
      throw new Error(`props judge: ${l}.whole is missing`);
    }
    if (!String(j[l].reason ?? '').trim()) {
      throw new Error(`props judge: ${l} has no reason`);
    }
  }
  if (!String(j.verdict ?? '').trim()) {
    throw new Error('props judge: no verdict sentence');
  }
  return j;
}

/** Words wrapped to lines of at most `n` characters. */
export function wrapLines(text, n = 70) {
  const out = [];
  let line = '';
  for (const w of text.trim().split(/\s+/)) {
    const word = w.length > n ? w.slice(0, n) : w;
    if (line && line.length + 1 + word.length > n) {
      out.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return line ? [...out, line] : out;
}

/** A cropped or covered rival picture cannot be beaten or lost to: the
 * pair is void and is judged again on another row of the family. */
export const outcomeOf = (falls, rivalWhole) => !rivalWhole ? 'void'
  : falls.length === 0 ? 'win' : 'lose';

const scoresOf = (c, a) => Object.fromEntries(c.map((k) =>
  [k, POINTS.includes(k) ? a[k] : null]));

/** Judges one pair; `compare` is marketingFloorCompare, `ask` the seat. */
export async function judgePair({ ask, compare, criteria, shuffle, id,
  round, now, page = false }, ours, theirs, subject) {
  const order = shuffle(['ours', 'rival']);
  const by = { ours, rival: theirs };
  const files = { A: { name: 'A-view1.jpg', bytes: by[order[0]] },
    B: { name: 'B-view1.jpg', bytes: by[order[1]] } };
  const task = judgeTask({ A: files.A.name, B: files.B.name }, subject,
    page);
  const r = await ask({ task, files: [files.A, files.B] });
  const a = parseAnswer(r.text);
  const at = (who) => a[order[0] === who ? 'A' : 'B'];
  const o = scoresOf(criteria, at('ours'));
  const t = scoresOf(criteria, at('rival'));
  const c = compare(o, [t], { ours: at('ours').originality,
    floor: [at('rival').originality] });
  return { prop: id, round, judge: r.model, costUsd: r.costUsd,
    shown: order, ours: o, rivalScores: t,
    oursOriginality: at('ours').originality,
    rivalOriginality: at('rival').originality, oursOverall: c.oursOverall,
    whole: { ours: at('ours').whole, rival: at('rival').whole },
    falls: c.falls, outcome: outcomeOf(c.falls, at('rival').whole),
    reasons: { ours: wrapLines(String(at('ours').reason).slice(0, 700)),
      rival: wrapLines(String(at('rival').reason).slice(0, 700)),
      verdict: wrapLines(a.verdict.slice(0, 700)) }, at: now() };
}

/** The viewer of the rival's page: a crop of its desktop shot. */
function rivalPicture(slug) {
  const rel = `lab/w-hx-b/shots/${slug}/desktop-first.png`;
  const src = path.join(DIR, 'held', '_refs', `${slug}.png`);
  fs.mkdirSync(path.dirname(src), { recursive: true });
  fs.writeFileSync(src, Buffer.from(readHeld(ROOT, rel)));
  const out = path.join(DIR, 'held', '_refs', `${slug}-viewer.jpg`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf',
    'crop=944:372:248:528', out]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  return new Uint8Array(fs.readFileSync(out));
}

/** The first screen of a rival's page held at `rel` (any format). */
function rivalPage(id, rel) {
  const src = path.join(DIR, 'held', '_refs', `${id}-page${path.extname(rel)}`);
  fs.mkdirSync(path.dirname(src), { recursive: true });
  fs.writeFileSync(src, Buffer.from(readHeld(ROOT, rel)));
  const out = path.join(DIR, 'held', '_refs', `${id}-page.jpg`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf',
    'scale=1440:-2', out]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  return new Uint8Array(fs.readFileSync(out));
}

export function parseArgs(argv) {
  const a = { round: 1 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--id', '--round', '--seed', '--page', '--rival'].includes(k)) {
      a[k.slice(2)] = argv[++i];
    }
    else throw new Error(`unknown argument ${k}`);
  }
  if (!a.id) throw new Error('--id names the prop');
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
  const v = await import(
    '../packages/contract/src/marketing-floor-verdict.ts');
  const { text: system } = buildSystem('creative-director');
  const seat = fl.seatModel();
  const dir = path.join(DIR, 'verdicts');
  fs.mkdirSync(dir, { recursive: true });
  const answers = path.join(dir, `${a.id}--r${a.round}.answers.txt`);
  const ask = fl.checkedSeat(async ({ task, files }) => {
    const r = await usage.withUsage({ actions: ACTIONS,
      job: JOB, step: 'props-judge',
      role: 'creative-director' }, () => claudeAsk({ channel: 'pair-judge',
        model: seat, system,
      task, files }));
    fs.appendFileSync(answers, `--- ${r.model}, USD ${r.costUsd}\n`
      + `${r.text}\n`);
    return r;
  }, seat);
  const pageMode = Boolean(a.page);
  const oursFile = pageMode ? await (await import('./lib/scenes/shoot.mjs'))
    .shootHtml(ROOT, a.page, path.join(DIR, 'held', '_refs',
      `${a.id}-ours.jpg`)) : path.join(DIR, 'held', a.id, 'judge.jpg');
  const ours = new Uint8Array(fs.readFileSync(oursFile));
  const verdict = await judgePair({ ask, compare: v.marketingFloorCompare,
    page: pageMode, criteria: v.MARKETING_FLOOR_CRITERIA, id: a.id,
    round: a.round,
    shuffle: fl.shuffler(a.seed === undefined ? undefined : Number(a.seed)),
    now: () => new Date().toISOString() }, ours,
  pageMode ? rivalPage(a.id, a.rival) : rivalPicture(a.id),
  pageMode ? a.id.replace(/-/g, ' ') : a.id.replace(/-\d+$/, '')
    .replace(/-/g, ' '));
  const f = path.join(dir, `${a.id}--r${a.round}.json`);
  fs.writeFileSync(f, `${JSON.stringify(verdict, null, 1)}\n`);
  console.log(`${a.id} r${a.round}: ${verdict.outcome}; ours `
    + `${verdict.oursOverall}; falls ${verdict.falls.map((x) =>
      `${x.criterion} ${x.ours}<${x.floor}`).join(', ') || 'none'}; `
    + `USD ${verdict.costUsd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
