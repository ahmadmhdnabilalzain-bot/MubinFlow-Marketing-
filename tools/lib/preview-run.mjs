// One concept's preview, made and judged (LEDGER 4qe, 4mq): the
// maker's page, the code gates, the browser's check that every face
// loads, the capture on desktop and phone, and the floor gate's verdict
// (tools/floor-gate.mjs, kind page). A code fault or a floor fail goes
// back to the maker once; the second holds that concept with its
// reasons and costs the run nothing more (the other concepts go on).
// Every part that reaches a model, a browser or the network is passed in
// (`d`), so a test runs the whole loop with fakes.
import fs from 'node:fs';
import path from 'node:path';
import {
  familiesNamed, loadFaults, previewFaults,
} from './preview-gates.mjs';
import { cssOf } from './preview-html.mjs';
import { fetchFont, writeAllFonts } from './preview-google.mjs';
import { filesOf, makerTask, writePage } from './preview-maker.mjs';
import { copyScreens, screensOf } from './preview-screens.mjs';

/** A gate fault and a floor fail each get one revision. */
export const REVISIONS = { gate: 1, floor: 1 };
const LINK = '<link rel="stylesheet" href="fonts.css">';

const read = (dir) => Object.fromEntries(fs.readdirSync(dir)
  .filter((f) => /\.(html|css)$/.test(f) && f !== 'fonts.css')
  .map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));

/** The page links the faces code writes for it. */
function linkFonts(dir, files) {
  const html = files['index.html'];
  if (html.includes('fonts.css')) return;
  const at = /<\/head>/i.test(html) ? html.replace(/<\/head>/i,
    `${LINK}</head>`) : html.replace(/<body\b/i, `<head>${LINK}</head>$&`);
  fs.writeFileSync(path.join(dir, 'index.html'), at);
}

/** One maker run: ask, write the page, add fonts and screens, then the
 * code gates and the browser's font check. { faults, cost }. */
async function makeOnce(c, i, d, dir, screens, fix) {
  const task = makerTask({ concept: c, shared: i.shared,
    context: i.context, screens, guidelines: i.guidelines, fix });
  const r = await d.ask({ model: i.model, system: i.system, task });
  const got = filesOf(r.text);
  const cost = r.costUsd ?? 0;
  if (got.faults.length > 0) return { faults: got.faults, cost };
  writePage(dir, got.files);
  linkFonts(dir, got.files);
  const files = read(dir);
  const fams = familiesNamed(cssOf(files));
  const loaded = await writeAllFonts(i.root, dir, fams, { concept: c,
    cache: path.join(i.docs, 'concept-preview', '_fonts'),
    fetch: d.fetchFont ?? fetchFont });
  if (loaded.faults.length > 0) return { faults: loaded.faults, cost };
  copyScreens(dir, screens);
  const faults = previewFaults({ concept: c, files, dir, order: i.order,
    suite: i.suite, screens, m: i.m });
  if (faults.length > 0) return { faults, cost };
  const srv = await d.serve(dir);
  try { return { faults: loadFaults(await d.probe(srv.url, fams), fams),
    cost };
  } finally { await srv.close(); }
}

/** The capture of the page on desktop and phone into `<dir>/capture`
 * and the floor gate's verdict on it; { verdict, captures, cost }. */
async function judgeOnce(c, i, d, dir, round) {
  const tmp = fs.mkdtempSync(path.join(i.tmp, 'cap-'));
  const srv = await d.serve(dir);
  try {
    await d.capture(srv.url, tmp);
    const mf = JSON.parse(fs.readFileSync(path.join(tmp,
      'manifest.json'), 'utf8'));
    const out = path.join(dir, 'capture');
    fs.mkdirSync(out, { recursive: true });
    const captures = {};
    for (const size of ['desktop', 'phone']) {
      const v = mf.views.find((x) => x.size === size);
      fs.copyFileSync(path.join(tmp, v.pictures.full),
        path.join(out, `${size}.png`));
      captures[size] = path.join(out, `${size}.png`);
    }
    const verdictFile = path.join(dir, 'verdict.json');
    const verdict = await d.floor({ job: i.job, subject: c.id, round,
      sector: i.sector, dir: tmp, out: verdictFile });
    fs.writeFileSync(verdictFile, `${JSON.stringify(verdict, null, 2)}\n`);
    return { verdict, captures, cost: verdict.costUsd ?? 0 };
  } finally { await srv.close(); fs.rmSync(tmp, { recursive: true,
    force: true }); }
}

/** The whole verdict as the maker is given it: the verdict and, where
 * the judge's words are filed beside it, what the judge said. */
export function wholeVerdict(v, dir) {
  const said = path.join(dir, 'verdict.json.answers.txt');
  return [`The floor gate sent the page back (round ${v.round}): ${
    JSON.stringify(v)}`, ...(fs.existsSync(said) ? [`What the judge said:\n${
    fs.readFileSync(said, 'utf8')}`] : [])];
}

const rel = (i, p) => path.relative(i.docs, p);

/** The record row of one concept: how it stands. */
function rowOf(c, i, dir, s) {
  const cap = s.captures;
  return { concept: c.id, headline: c.headline,
    page: `docs/${rel(i, path.join(dir, 'index.html'))}`,
    ...(cap ? { desktop: `docs/${rel(i, cap.desktop)}`,
      phone: `docs/${rel(i, cap.phone)}` } : {}),
    ...(s.verdict ? { verdict: `docs/${rel(i, path.join(dir,
      'verdict.json'))}` } : {}),
    outcome: s.passed ? 'passed' : 'held', reasons: s.reasons ?? [],
    rounds: s.rounds, costUsd: Number(s.cost.toFixed(4)) };
}

/** Whether one run cost more than the order's spend rule lets it. */
const over = (i, usd) => usd * 1e6 > i.limits.maxCostMicros;

/** The floor verdict's fall-shorts, in plain words. */
export function plainOf(v) {
  const falls = (v.falls ?? []).map((f) => `it fell short of the reference `
    + `list on ${f.criterion} (ours ${f.ours}, the floor ${f.floor})`);
  const skin = (v.reskin ?? []).map((r) => `it is a re-skin of ${r.url}: `
    + `${r.reason}`);
  const all = [...falls, ...skin];
  return all.length > 0 ? all : [`the floor gate's outcome was ${
    v.outcome}`];
}

/** One round: the maker, then (if the code gates stand) the judge. */
async function oneRound(c, i, d, k) {
  const m = await makeOnce(c, i, d, k.dir, k.sc, k.fix);
  k.s.cost += m.cost;
  if (over(i, m.cost)) return { kind: 'stop', plain: ['the run cost more '
    + 'than the order\'s spend rule allows'] };
  if (m.faults.length > 0) return { kind: 'gate', plain: m.faults,
    fix: m.faults };
  const j = await judgeOnce(c, i, d, k.dir, k.used.floor + 1);
  Object.assign(k.s, { cost: k.s.cost + j.cost, captures: j.captures,
    verdict: j.verdict });
  if (j.verdict.outcome === 'pass') return { kind: 'pass' };
  return { kind: 'floor', plain: plainOf(j.verdict),
    fix: wholeVerdict(j.verdict, k.dir) };
}

/** One concept's preview. `i`: the run's facts, `d`: its seams.
 * Returns the concept's row, held with its reasons or passed. */
export async function previewOne(c, i, d) {
  const dir = path.join(i.docs, 'concept-preview', c.id);
  const sc = screensOf(c, i.order, i.opts);
  const s = { cost: 0, rounds: 0 };
  if (sc.missing.length > 0) return rowOf(c, i, dir, { ...s, reasons: [
    `no file for the screen ${sc.missing.join(', ')} in the uploads`] });
  const k = { dir, sc: sc.found, s, fix: [], used: { gate: 0, floor: 0 } };
  for (let n = 0; n < 4; n++) {
    s.rounds += 1;
    const r = await oneRound(c, i, d, k);
    if (r.kind === 'pass') return rowOf(c, i, dir, { ...s, passed: true });
    s.reasons = r.plain;
    if (r.kind === 'stop' || k.used[r.kind] >= REVISIONS[r.kind]) break;
    k.used[r.kind] += 1;
    k.fix = r.fix;
  }
  return rowOf(c, i, dir, { ...s, passed: false });
}
