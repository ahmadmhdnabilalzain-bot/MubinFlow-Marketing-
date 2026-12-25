// LEDGER 4oa: a catalogue row moves from gap to ours only with a
// winning verdict file named in the row. This builds the rows of the
// placeholder logo library and of the brand packs from the verdict
// files of the beat checks (tools/logo-beat.mjs, tools/pack-beat.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { openRuled } from './talk-state.mjs';
import { verdictCounts, voidReason } from './verdict-void.mjs';

export const LIB = 'packages/logo-library';
export const UNITS = { logo: 'placeholder-logo-library', pack: 'brand-pack' };
export const VERDICT_DIRS = { logo: 'lab/w-gap-logos/verdicts',
  pack: 'lab/w-gap-logos/verdicts-packs' };
const SHARED = { logo: [`${LIB}/src/catalogue.ts`],
  pack: [`${LIB}/src/pack.ts`, `${LIB}/src/pack-brands.ts`] };

export const slugOf = (r) => (Array.isArray(r.url) ? r.url.join('')
  : r.url).split('/').pop();

/** The marks file that draws a logo id (or null). */
export function markFile(root, id) {
  const dir = path.join(root, LIB, 'src');
  for (const f of fs.readdirSync(dir)) {
    if (!/^marks-.*\.ts$/.test(f)) continue;
    if (fs.readFileSync(path.join(dir, f), 'utf8').includes(`id: "${id}",`)) {
      return `${LIB}/src/${f}`;
    }
  }
  return null;
}

/** Lines of at most `n` characters. */
export function lines(text, n = 66) {
  const out = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if (line !== '' && line.length + 1 + w.length > n) {
      out.push(`${line} `); line = w;
    } else line = line === '' ? w : `${line} ${w}`;
  }
  return line === '' ? out : [...out, line];
}

const NEXT = { originality: 'draw the idea with a fresher construction',
  aesthetics: 'finish the craft: shape, shading and balance', imagery:
  'raise the finish of the drawing and the applications', type: 'pair a '
  + 'better face with the mark', colour: 'rework the palette',
layout: 'tighten the lockup', clarity: 'show the whole identity more '
  + 'plainly', usability: 'make it plainer to use' };

/** The reason a row stays a gap: what was judged and what is next. */
export function gapReason(v, kind) {
  const pts = Object.entries(v.ours).filter(([, x]) => x !== null)
    .map(([k, x]) => `${k} ${x}/${v.rivalScores[k]}`).join(', ');
  const falls = v.falls.map((f) => f.criterion);
  const first = ['originality', 'imagery', 'aesthetics', 'type', 'colour',
    'layout', 'clarity', 'usability'].find((c) => falls.includes(c));
  const what = kind === 'pack' ? 'the pack' : 'the logo';
  return lines(`Ours ${v.logo} (${LIB}) is judged beside the page, round `
    + `${v.round}: ${pts}, originality ${v.oursOriginality}/`
    + `${v.rivalOriginality} (ours/theirs); short on ${falls.join(', ')}. `
    + `Next: ${NEXT[first] ?? 'draw it again'} for ${what}.`);
}

/** A win stands when each of the last two rounds is a win: one lucky
 * judgement is not enough (the judge's scores move by a point). */
export const held2 = (rec) => !openRuled(rec.talks)
  && rec.rounds.length >= 2
  && rec.rounds.slice(-2).every((r) => r.outcome === 'win'
    && verdictCounts(r));

export function readVerdict(root, kind, slug) {
  const f = path.join(root, VERDICT_DIRS[kind], `${slug}.json`);
  if (!fs.existsSync(f)) return null;
  const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
  return { rec, latest: rec.rounds[rec.rounds.length - 1],
    file: `${VERDICT_DIRS[kind]}/${slug}.json` };
}

/** One row moved, or kept as a gap, by its verdict. Returns the row. */
export function applyRow(root, kind, row, hold = false) {
  const slug = slugOf(row);
  const v = readVerdict(root, kind, slug);
  if (!v) return row;
  const mine = (x) => x.startsWith(`${LIB}/`) || x.startsWith(
    VERDICT_DIRS[kind]);
  const held = (row.ours ?? []).filter((x) => !mine(x));
  const files = kind === 'logo' ? [markFile(root, v.rec.logo), ...SHARED.logo]
    : SHARED.pack;
  const next = { ...row, ours: [...held, ...files.filter(Boolean)] };
  if (!verdictCounts(v.latest)) {
    next.gap = { reason: voidReason(v.latest, lines(`Ours ${v.rec.logo} `
      + `(${LIB}) is built; the verdicts are in ${v.file}.`)),
    unit: UNITS[kind] };
  } else if (hold) {
    next.gap = { reason: lines('Not judged (4oj): the judge is on hold. '
      + `Ours ${v.rec.logo} (${LIB}) is built; earlier verdicts are in `
      + `${v.file}.`), unit: UNITS[kind] };
  } else if (held2(v.rec)) {
    next.ours.push(v.file);
    delete next.gap;
  } else {
    next.gap = { reason: gapReason(v.latest, kind), unit: UNITS[kind] };
  }
  return next;
}

/** The part files with every row of the two units applied. */
export function applyAll(root, hold = false) {
  const out = {};
  for (const part of ['b', 'd', 'd2', 'd3']) {
    const f = path.join(root, 'org/horizonx-catalogue', `${part}.json`);
    const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
    let changed = 0;
    const next = rows.map((r) => {
      const kind = r.gap?.unit === UNITS.logo ? 'logo' : r.gap?.unit
        === UNITS.pack ? 'pack' : (r.ours ?? []).some((x) => x.startsWith(
          `${LIB}/src/catalogue.ts`)) ? 'logo' : (r.ours ?? []).some((x) =>
          x === `${LIB}/src/pack.ts`) ? 'pack' : null;
      if (!kind) return r;
      const n = applyRow(root, kind, r, hold);
      if (n !== r) changed++;
      return n;
    });
    out[part] = { file: f, text: `${JSON.stringify(next, null, 1)}\n`,
      changed };
  }
  return out;
}

/** Why a row of ours cannot stand: a row with files of the library
 * and no gap must name a verdict file that exists, is a win in each of
 * its last two rounds and is for this row. [] when it stands or is a
 * gap. */
export function standingProblems(root, row) {
  const mine = (row.ours ?? []).some((x) => x.startsWith(`${LIB}/src/`));
  if (!mine || row.gap) return [];
  const slug = slugOf(row);
  const named = row.ours.filter((x) => /^lab\/w-gap-logos\/verdicts(-packs)?\//
    .test(x));
  if (named.length !== 1) {
    return [`${slug}: ours with no gap must name one verdict file`];
  }
  const f = path.join(root, named[0]);
  if (!fs.existsSync(f)) return [`${slug}: no verdict file ${named[0]}`];
  const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
  const bad = [];
  if (rec.row !== slug) bad.push(`${slug}: the verdict is for ${rec.row}`);
  if (!held2(rec)) {
    bad.push(`${slug}: the latest two verdicts are not both wins that `
      + 'count (4op)');
  }
  return bad;
}
