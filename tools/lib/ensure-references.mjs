// What a tool that judges or makes a piece must reach before it acts
// (LEDGER 4ny, 4nx): the pack of its agent, the floor guidelines (study
// hash current), the visual evidence and the pictures, fetched by hash
// from the references clone when not on this machine. Any gap throws
// "references missing: ...", naming each one; nothing is skipped and no
// smaller set is used. With `videoNotes: { sector, job }` it also
// describes the sector's reference videos that have no note (LEDGER
// 4pf). Twin of marketingEnsureReferences in
// packages/marketing (services/references.ts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  allLists, fetchOne, readList, refsDir, sha256,
} from './references.mjs';
import { assertJudgingOpen } from './judging-hold.mjs';
import { ensureSectorNotes } from './sector-notes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const nonEmpty = (f) => fs.existsSync(f) && fs.statSync(f).size > 0;

/** Repository path to hash, over every list. */
function heldHashes(root) {
  const held = new Map();
  for (const l of allLists(root)) {
    for (const e of readList(root, l)) held.set(e.path, { hash: e.hash,
      list: l });
  }
  return held;
}

function packGaps(ids, root) {
  return ids.filter((id) => !nonEmpty(path.join(root, 'skills', id,
    'SKILL.md'))).map((id) => `pack ${id}: skills/${id}/SKILL.md is `
    + 'missing or empty');
}

async function guidelineGaps(root) {
  try {
    const m = await import('../../packages/marketing/src/marketing/'
      + 'index.ts');
    m.marketingLoadFloorGuidelines(root);
    return [];
  } catch (e) { return [`guidelines: ${e.message}`]; }
}

function evidenceGaps(root, env) {
  const f = env.MF_VISUAL_EVIDENCE
    ?? path.join(root, 'org/visual-evidence.json');
  try { JSON.parse(fs.readFileSync(f, 'utf8')); return []; } catch {
    return [`evidence: ${f} is missing or does not read`];
  }
}

/** One picture's gap, or null; a held picture not here is fetched. */
function pictureGap(p, root, refDir, held, got, lost) {
  const h = held.get(path.posix.normalize(p));
  const here = path.join(root, p);
  if (fs.existsSync(here)) {
    return h && sha256(here) !== h.hash
      ? `${p}: hash differs from its list` : null;
  }
  if (!h) return `${p}: not on disk and in no hash list`;
  if (!fs.existsSync(path.join(refDir, '.git'))) {
    lost.push(p);
    return null;
  }
  const gap = fetchOne(root, refDir, p, h.hash);
  if (!gap) got.push(p);
  return gap;
}

/** LEDGER 4pf: the order's sector is set, so the reference videos of
 * exactly that sector with no note are described now, once each, under
 * the order's job (MF_USAGE_JOB or `job`), before the maker or judge
 * needs them. */
async function sectorVideoNotes(n, o, env) {
  const job = n.job ?? env.MF_USAGE_JOB;
  if (!n.sector || !job) {
    throw new Error('references missing: video notes need the order\'s '
      + 'sector and job');
  }
  const { nowUae } = await import('./usage.mjs');
  const usage = { job, step: 'motion-notes', role: 'film-editor',
    use: 'video-notes',
    service: 'pictures-and-video',
    root: env.MF_JOBS_ROOT };
  await ensureSectorNotes(n.sector, { usage, date: nowUae(),
    root: o.root, ...(o.sectorOpts ?? {}) });
}

/** Checks packs, guidelines, evidence, files and pictures; fetches held
 * pictures by hash. Throws `references missing: ...` on any gap.
 * Returns the repository paths fetched. `o.seatWork` is set only by
 * tools/claude-seat.mjs, after tools/lib/seat-work.mjs named the step
 * as a seat's drafting: only that skips the judging hold (LEDGER 4td). */
export async function ensureReferences(needs, o = {}) {
  if (!o.seatWork) assertJudgingOpen('ensureReferences');
  const root = o.root ?? ROOT;
  const env = o.env ?? process.env;
  const refDir = refsDir(env);
  const gaps = [...packGaps(needs.pack ?? [], root),
    ...(needs.guidelines ? await guidelineGaps(root) : []),
    ...(needs.evidence ? evidenceGaps(root, env) : []),
    ...(needs.files ?? []).filter((f) => !nonEmpty(path.resolve(root, f)))
      .map((f) => `file ${f}: missing or empty`)];
  const pics = [...new Set(needs.pictures ?? [])];
  const held = pics.length ? heldHashes(root) : new Map();
  const got = [];
  const lost = [];
  for (const p of pics) {
    const g = pictureGap(p, root, refDir, held, got, lost);
    if (g) gaps.push(g);
  }
  if (lost.length) gaps.push(`no references clone at ${refDir}; held `
    + `pictures not on disk: ${lost.join(', ')}`);
  if (gaps.length) throw new Error(`references missing: ${gaps.join('; ')}`);
  if (needs.videoNotes) await sectorVideoNotes(needs.videoNotes, o, env);
  return got;
}

/** Repository paths of the pictures of the given references in an
 * evidence map (id to pictures, with `aspectPictures`). */
export function evidencePictures(evidence, ids, root = ROOT) {
  const rel = (p) => path.relative(root, path.resolve(root, p))
    .split(path.sep).join('/');
  return [...new Set(ids.flatMap((id) => [...(evidence[id] ?? []),
    ...(evidence[id]?.aspectPictures ?? [])]).map(rel))];
}
