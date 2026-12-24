#!/usr/bin/env node
// The eye half of the exam (LEDGER 5co): gives each piece's pictures to
// the block's eye reviewer and keeps what it names. COSTS MONEY: one or
// two Claude calls a piece, filed in spend/. The reviewer runs from the
// block's tree, which holds no answers, under neutral picture names.
//
//   node tools/clean-pool-exam-eye.mjs --block <tree> --pictures <dir>
//     --out named.json --beside <dir> [--only r01,m01] [--extra dir]
//     [--budget 10]   (beside: <dir>/<id>/ two case pictures, another site)
//     [--rest <dir>]  (the screens at rest, made by clean-pool-exam-rest.mjs)
//
// Then mark: node tools/clean-pool-exam.mjs --named named.json
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXAM, loadPieces } from './clean-pool-exam.mjs';
import { neutral } from './clean-pool-exam-rest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WIDTHS = { desktop: 1440, phone: 390 };

/** Every line needs its view: a narrow picture is also a phone one, and
 * an Arabic one also an Arabic one. */
export function viewsOf(source) {
  const narrow = /-(375|390)\b|phone/.test(source);
  const arabic = /-ar[-.]|\/ar-|arabic/.test(source);
  return ['desktop', ...narrow ? ['phone'] : [], ...arabic ? ['arabic'] : []];
}

function jpeg(bytes, ext) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-eye-'));
  const [inp, out] = [`in${ext}`, 'out.jpg'].map((f) => path.join(tmp, f));
  fs.writeFileSync(inp, bytes);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', inp, '-vf',
    'scale=\'min(1920,iw)\':-2', '-frames:v', '1', '-q:v', '3', out]);
  const made = fs.readFileSync(out);
  fs.rmSync(tmp, { recursive: true, force: true });
  return made;
}

/** A master sheet, taken only when its sha256 is the one answered. */
function sheet(piece, source, shas, dir) {
  const name = [source].flat().join('').replace(/^store .*?-[a-f]-/, '');
  const bytes = fs.readFileSync(path.join(dir, piece.case, name));
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (![shas].flat().join('').startsWith(sha)) {
    throw new Error(`${piece.id}: ${name} is not the sheet answered`);
  }
  return bytes;
}

async function ofPage(file, browser) {
  const out = [];
  for (const [view, width] of Object.entries(WIDTHS)) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ fullPage: true });
    await page.close();
    const views = /arabic|good-2/.test(file) ? [view, 'arabic'] : [view];
    out.push(...views.map((v) => ({ view: v, bytes: jpeg(png, '.png') })));
  }
  return out;
}

/** The prepared screens of one piece, first screens first. */
export function atRest(folder) {
  return fs.readdirSync(folder).sort().map((f, i) => ({
    view: f.split('-')[0], name: `picture-${i + 1}.jpg`,
    bytes: fs.readFileSync(path.join(folder, f)) }));
}

/** [{ view, name, bytes }] for one piece; names tell the reviewer nothing. */
export async function picturesOf(piece, { dir, browser, rest }) {
  if (rest) return atRest(path.join(rest, neutral(piece.id)));
  const src = piece.source;
  let got;
  if (src.startsWith('page ')) {
    got = await ofPage(path.join(EXAM, src.slice(5)), browser);
  } else if (src.startsWith('git ')) {
    const at = src.slice(4);
    const bytes = jpeg(execFileSync('git', ['show', at],
      { cwd: ROOT, maxBuffer: 1 << 28 }), path.extname(at));
    got = viewsOf(at).map((view) => ({ view, bytes }));
  } else {
    got = [['desktop', src, piece.sha256],
      ['phone', piece.source2, piece.sha2562]].map(([view, s, sha]) => (
      { view, bytes: jpeg(sheet(piece, s, sha, dir), '.webp') }));
  }
  return got.map((p, i) => ({ ...p, name: `picture-${i + 1}.jpg` }));
}

/** Asks for each piece not yet in `out`, writing after every one. */
export async function runEye(pieces, review, out, give, budget = Infinity) {
  const read = () => (fs.existsSync(out)
    ? JSON.parse(fs.readFileSync(out, 'utf8')) : {});
  let spent = 0;
  for (const p of pieces.filter((x) => !read()[x.id])) {
    if (spent >= budget) throw new Error(`budget reached: ${spent} usd`);
    const r = await review(await give(p), p);
    spent += r.costUsd;
    // judged answers carry `whole`; a refused one carries neither
    if (!r.lines && !r.whole) {
      throw new Error(`${p.id}: ${r.faults.join('; ')}`);
    }
    const named = [...r.broken.map((b) => b.id),
      ...r.whole?.below ? ['WHOLE'] : []];
    fs.writeFileSync(out, `${JSON.stringify({ ...read(), [p.id]: named },
      null, 1)}\n`);
    // the places, to read the answers by; never pushed for a master
    fs.appendFileSync(`${out}.where`, `${JSON.stringify({ id: p.id,
      broken: r.broken.map((b) => `${b.id} ${b.where}`), faults: r.faults,
      remarks: r.remarks, readers: r.whole?.readers })}\n`);
    console.log(`${p.id} calls ${r.calls} usd ${r.costUsd.toFixed(2)}`
      + ` of ${spent.toFixed(2)} named ${named.join(',') || 'none'}`);
  }
}

async function main(argv) {
  const opt = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? null : argv[i + 1];
  };
  const [block, dir, out] = ['block', 'pictures', 'out'].map(opt);
  const beside = opt('beside');
  if (!block || !dir || !out || !beside) {
    throw new Error('--block --pictures --out --beside');
  }
  const lib = (f) => import(pathToFileURL(path.resolve(block,
    'tools/lib', f)).href);
  const { judgeEye, caseSheetPictures } = await lib('cheap-look/judge.mjs');
  const { claudeAsk } = await lib('claude-ask.mjs');
  const { withUsage } = await lib('usage.mjs');
  const { cardOrder } = await lib('card-steps-testkit.mjs');
  const { launchLook } = await lib('cheap-look/page.mjs');
  process.env.MF_ORDER_FILE = cardOrder();
  const only = opt('only')?.split(',');
  const extra = opt('extra');
  const pieces = [...loadPieces(), ...(extra ? loadPieces(extra) : [])]
    .filter((p) => !only || only.includes(p.id))
    // two widths of one page are one piece at rest, under the first id
    .filter((p) => !opt('rest')
      || fs.existsSync(path.join(opt('rest'), neutral(p.id))));
  const rest = opt('rest');
  const browser = await launchLook();
  const ctx = { job: 'INT-cheap-look-exam', step: 'eye', service: 'website',
    role: 'creative-director', root: ROOT };
  try {
    await runEye(pieces, (pictures, p) => withUsage(ctx, () => judgeEye(
      { ask: claudeAsk, pictures, kind: 'concept',
        sheetPictures: caseSheetPictures(path.join(beside, p.id)) })),
    path.resolve(out), (p) => picturesOf(p, { dir, browser, rest }),
    Number(opt('budget') ?? 10));
  } finally { await browser.close(); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2));
}
