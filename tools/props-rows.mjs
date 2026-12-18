// Writes the catalogue rows of the 3d-prop-library, env-3d and
// w-hx-3d-library gap units from what is filed (LEDGER 4oa): the files
// that hold them and the judge's verdicts. A row leaves the gap only
// when its family's verdict file says win; otherwise it stays a gap
// whose reason carries the scores and the next change.
//   node tools/props-rows.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { familyOf, MARKETING_PROP_SPECS } from
  './lib/asset-3d/props/index.mjs';
import { isVoidMarked, verdictCounts } from './lib/verdict-void.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIR = path.join(ROOT, 'org', 'horizonx-catalogue');
const LAB = 'lab/w-gap-props';
const PROPS = 'tools/lib/asset-3d/props';
const MARK = 'Ours (w-gap-props): ';
const NEXT = {
  imagery: 'scan-grade surface detail: 2K maps and sculpted wear',
  colour: 'photographic colour and material maps, not noise',
  layout: 'truer proportion and silhouette detail for this object',
  motion: 'richer motion: wind, flow and light that keep changing',
  originality: 'more distinctive forms',
};
const FILES = fs.readdirSync(path.join(ROOT, PROPS))
  .filter((f) => f.startsWith('fam-'));

const read = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const write = (f, j) => fs.writeFileSync(path.join(DIR, f),
  `${JSON.stringify(j, null, 1)}\n`);
const text = (x) => (Array.isArray(x) ? x.join('') : x);
const have = (p) => fs.existsSync(path.join(ROOT, p));
const mean = (o) => {
  const v = Object.values(o).filter((x) => typeof x === 'number');
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};

/** Text as chunks of at most `n` characters, split at spaces. */
export function chunks(t, n = 58) {
  const out = [];
  let line = '';
  for (const w of t.split(/\s+/)) {
    if (line && line.length + 1 + w.length > n) {
      out.push(`${line} `);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  return line ? [...out, line] : out;
}

/** The biggest deficit of a verdict, as the next change. */
export function nextChange(v) {
  const falls = v.falls.filter((f) => NEXT[f.criterion]);
  if (!falls.length) return 'the summary scores: raise every point';
  const worst = falls.sort((a, b) => (b.floor - b.ours)
    - (a.floor - a.ours))[0];
  return NEXT[worst.criterion];
}

export function summary(v, id) {
  const them = mean(v.rivalScores);
  if (v.outcome === 'void') {
    return `${id} not judged (4oj): the rival picture hid the object, `
      + `the pair was void; ours scored ${v.oursOverall}`;
  }
  return `${id} judged ${v.outcome}: ours ${v.oursOverall} against `
    + `${them.toFixed(1)}`;
}

function setRow(r, add, verdicts, extra) {
  const ours = [...(r.ours ?? []).filter((f) => !f.startsWith(PROPS)
    && !f.startsWith(LAB)), ...add].filter(have);
  r.ours = [...new Set(ours)];
  const won = verdicts.length > 0 && verdicts.every((v) => v.outcome
    === 'win');
  if (won) {
    delete r.gap;
    r.holds = 'ours';
    return;
  }
  if (verdicts.length === 0 && isVoidMarked(r.gap?.reason)) return;
  const v = verdicts[0];
  const note = v ? `${summary(v.v, v.id)}; next: ${nextChange(v.v)}.`
    : 'not judged (4oj).';
  r.gap = { ...r.gap, reason: chunks(`${MARK}${extra} ${note}`) };
}

/** The latest round's verdict of an id, or null. */
export const verdictOf = (dir, id, base = ROOT) => {
  for (const round of [3, 2, 1]) {
    const f = `${LAB}/${dir}/${id}--r${round}.json`;
    if (fs.existsSync(path.join(base, f))) {
      const v = JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));
      // LEDGER 4op: a verdict made before the cut is no verdict.
      return verdictCounts(v) ? { id, f, v } : null;
    }
  }
  return null;
};

/** The family's sample: the first row with a verdict that is not void,
 * else the first with any verdict, else the first row. */
function sampleOf(rows) {
  const all = rows.map((s) => verdictOf('verdicts', s.id));
  return all.find((v) => v && v.v.outcome !== 'void')
    ?? all.find(Boolean) ?? null;
}

const UI_NOTE = `${MARK}this row is a game UI screen with HTML, PNG and SVG `
  + 'exports, not a 3D prop: it needs a game UI unit, not this one.';

function propRows(rows) {
  for (const r of rows) {
    if (r.gap?.unit === '3d-prop-library' && r.subtype === 'Game UI') {
      r.gap = { ...r.gap, reason: chunks(UI_NOTE) };
    }
  }
  const by = {};
  for (const s of MARKETING_PROP_SPECS) (by[familyOf(s)[0]] ??= []).push(s);
  for (const r of rows) {
    const s = MARKETING_PROP_SPECS.find((x) => x.id === r.slug);
    if (!s || r.gap?.unit !== '3d-prop-library') continue;
    const [b] = familyOf(s);
    const fam = FILES.find((f) => new RegExp(`export function ${b}\\b`)
      .test(fs.readFileSync(path.join(ROOT, PROPS, f), 'utf8')));
    const v = sampleOf(by[b]);
    setRow(r, [`${PROPS}/index.mjs`, `${PROPS}/${fam}`,
      `${LAB}/catalogue.json`, `${LAB}/covers/prop-${s.id}.webp`,
      `${LAB}/items/${s.id}/README.md`, `${LAB}/index.html`,
      ...(v ? [v.f] : [])], v ? [v] : [],
    `${by[b].length} props from the ${b} builder, glb, fbx and blend each.`);
  }
}

function sceneRows(rows) {
  for (const r of rows) {
    if (r.gap?.unit !== 'env-3d') continue;
    const v = verdictOf('scene-verdicts', r.slug);
    setRow(r, ['tools/lib/scenes/presets.mjs', 'tools/lib/scenes/engine.mjs',
      `${LAB}/scenes/catalogue.json`, `${LAB}/scenes/${r.slug}.jpg`,
      ...(v ? [v.f] : [])], v ? [v] : [],
    'a real-time three.js scene with its source and demo.');
  }
}

const COUNTS = [[/520 real-world/, 'we hold 310 props of the 520 it claims.'],
  [/33 real-time/, 'we hold 20 scenes of the 33 it claims.']];

function libraryRows(rows) {
  for (const r of rows) {
    if (r.gap?.unit !== 'w-hx-3d-library') continue;
    const scene = (r.ours ?? []).some((f) => f === 'lab/cap-gpgpu/README.md'
      || f.startsWith('tools/lib/scenes'));
    const id = scene ? 'scenes-index' : /collection/.test(r.kind ?? '')
      ? 'chair-collection' : 'models-index';
    const v = verdictOf('verdicts', id);
    const count = COUNTS.find(([re]) => re.test(text(r.quote ?? '')));
    const what = scene ? 'a scene index of 20 scenes with source.'
      : 'a browse page of 310 props with search, filter and files.';
    setRow(r, scene ? [`${LAB}/scenes/index.html`,
      `${LAB}/scenes/catalogue.json`, 'tools/lib/scenes/presets.mjs']
      : [`${LAB}/index.html`, `${LAB}/catalogue.json`,
        `${PROPS}/library-page.mjs`], v ? [v] : [],
    `${what} ${count ? count[1] : ''}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const f of ['b', 'c']) {
    const rows = read(`${f}.json`);
    if (f === 'b') {
      propRows(rows);
      sceneRows(rows);
    } else libraryRows(rows);
    write(`${f}.json`, rows);
  }
  console.log('rows written');
}
