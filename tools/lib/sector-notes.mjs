// LEDGER 4pf: the reference library is not described in bulk. When an
// order carries a sector, the reference videos of exactly that sector
// that have no note yet are described once each (the note is kept by
// the film's sha256), metered under the job, before a maker or judge
// needs them. A run over the whole references clone, or over a
// reference outside the order's sector, is refused.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heldFile } from './live-evidence.mjs';
import { assertStudyWatch } from './film-watch-hold.mjs';
import { describeVideo } from './motion-gemini.mjs';
import { hashOf, noteProblems, readNote } from './motion-notes.mjs';
import { rawEvidenceNow, SECTORS } from './reference-index.mjs';
import { refsDir } from './references.mjs';

// from the file's address: the app's bundle has no dirname
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
/** Films the owner or a client gave us: described as asked, not by
 * sector (the owner's test films live in the clone under this path). */
export const OWN_FILMS = 'lab/owner-tests/';

/** The reference videos of exactly this sector (not `general`):
 * [{ id, rel }] from the evidence. A sector that is not one of the
 * known ones throws. */
export function sectorVideos(sector, raw = rawEvidenceNow()) {
  if (!SECTORS.includes(sector)) throw new Error(`unknown sector ${sector}`);
  return (raw.entries ?? raw.references ?? [])
    .filter((e) => Array.isArray(e.sectors) && e.sectors.includes(sector))
    .map((e) => ({ id: e.id, rel: e.aspects?.motion?.video }))
    .filter((v) => typeof v.rel === 'string');
}

const validNote = (file, notesRoot) => {
  const n = readNote(hashOf(new Uint8Array(fs.readFileSync(file))),
    notesRoot);
  return n !== null && noteProblems(n).length === 0;
};

/** Describes, once each, the sector's reference videos that have no
 * valid note. Returns { described, kept } (ids). A video that is not
 * held (not on disk, not fetched by hash) is named in a thrown
 * "references missing" error: nothing is skipped. */
export async function ensureSectorNotes(sector, o = {}) {
  const root = o.root ?? ROOT;
  const dir = o.refDir ?? refsDir();
  const videos = sectorVideos(sector, o.raw);
  const files = videos.map((v) => [v, heldFile(v.rel, root, dir)]);
  const lost = files.filter(([, f]) => f === null).map(([v]) => v.rel);
  if (lost.length > 0) {
    throw new Error(`references missing: sector ${sector} videos not `
      + `held: ${lost.join(', ')}`);
  }
  const out = { described: [], kept: [] };
  for (const [v, f] of files) {
    if (validNote(f, o.notesRoot)) { out.kept.push(v.id); continue; }
    // a test's `askFn` sends nothing
    if (!o.askFn) assertStudyWatch();
    const r = await describeVideo(f, { usage: o.usage, date: o.date,
      root: o.notesRoot, askFn: o.askFn });
    if (!r.note) {
      throw new Error(`motion note short after ${r.asks} asks: ${v.id}: `
        + r.problems.join('; '));
    }
    out.described.push(v.id);
  }
  return out;
}

/** Why a run over these files is refused, or null: a folder, a file
 * outside the references clone (a client's film is never noted in
 * org/motion-notes), a reference outside the sector, or any reference
 * when no sector is given. The owner's films pass. */
export function refusal(files, sector, o = {}) {
  const clone = path.resolve(o.refDir ?? refsDir());
  const allowed = sector === undefined ? new Set()
    : new Set(sectorVideos(sector, o.raw).map((v) => path.join(clone,
      v.rel)));
  for (const f of files) {
    const abs = path.resolve(f);
    if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
      return `${f} is a folder: the references are not described in bulk`;
    }
    if (!abs.startsWith(`${clone}${path.sep}`)) {
      return `${f} is outside the reference clone: only reference films `
        + 'are noted here (a client\'s film stays on its order)';
    }
    if (abs.startsWith(path.join(clone, OWN_FILMS))) continue;
    if (!allowed.has(abs)) {
      return `${f} is a reference outside the order's sector `
        + `${sector ?? '(none given)'}`;
    }
  }
  return null;
}
