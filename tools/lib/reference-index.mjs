// Look references up by kind, business sector and aspect (LEDGER 4oq),
// so an agent or a judge reads the few that fit a job instead of every
// reference. Each entry of org/visual-evidence.json carries `sectors`:
// ids from the sector guideline files, or `general` for a site that
// sells across sectors. An unknown kind, sector or aspect throws; there
// is no fallback to everything. Nothing here judges or calls a model.
// The contract's marketing-reference-index.ts is the twin; a test holds
// the two together.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const floor = read('org/reference-floor.json');
const list = (v) => (Array.isArray(v) ? v : []);

/** The sector a site that sells across every sector carries. */
export const GENERAL = 'general';
/** The 22 sector ids, from the sector guideline study. */
export const SECTORS = read('org/floor-guidelines.json').sectors
  .map((s) => s.sector);

/** The raw evidence file as it stands now; no entries when missing. */
export function rawEvidenceNow(env = process.env) {
  const f = env.MF_VISUAL_EVIDENCE
    ?? path.join(root, 'org/visual-evidence.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    : { entries: [] };
}

/** The ids of the references a kind of piece is judged beside, in the
 * order of the floor list; none for a kind the floor does not know. */
export const idsOfKind = (kind) => floor.groups.flatMap((g) =>
  g.references.filter((r) => (r.kinds ?? g.kinds).includes(kind))
    .map((r) => r.id));

const entriesOf = (raw) => list(raw?.entries ?? raw?.references);

/** Why the sectors on the entries are not right: one line each for an
 * entry with no sector, a sector that is not a known id or twice. */
export function sectorProblems(raw, known = SECTORS) {
  const ok = new Set([...known, GENERAL]);
  return entriesOf(raw).flatMap((e) => {
    const s = e?.sectors;
    if (!Array.isArray(s) || s.length === 0) {
      return [`${e?.id}: no sectors`];
    }
    const out = s.filter((x) => !ok.has(x)).map((x) =>
      `${e.id}: unknown sector ${x}`);
    if (new Set(s).size !== s.length) out.push(`${e.id}: a sector twice`);
    return out;
  });
}

/** Why a sector given at onboarding is not one; [] when it is one of
 * the 22 sector ids or `general`. A job has exactly one. */
export const sectorProblem = (sector) => (sector === undefined
  ? ['no sector: the client\'s business sector is not given']
  : sector === GENERAL || SECTORS.includes(sector) ? []
    : [`unknown sector ${sector}`]);

function checkSector(sector) {
  if (sector !== GENERAL && !SECTORS.includes(sector)) {
    throw new Error(`unknown sector ${sector}`);
  }
}

/** Whether an entry serves a sector: it names it, or is general. */
function serves(e, sector) {
  if (!Array.isArray(e?.sectors) || e.sectors.length === 0) {
    throw new Error(`${e?.id}: no sectors`);
  }
  return e.sectors.includes(sector) || e.sectors.includes(GENERAL);
}

/** The ids of a kind for a sector (and `general`); the whole list of
 * the kind when the sector is not given. */
export function idsFor(kind, sector, raw = rawEvidenceNow()) {
  const ids = idsOfKind(kind);
  if (sector === undefined) return ids;
  checkSector(sector);
  const by = new Map(entriesOf(raw).map((e) => [e.id, e]));
  return ids.filter((id) => by.has(id) && serves(by.get(id), sector));
}

/** What a verdict says of the sector it was judged for. */
export const sectorNote = (sector, count) => (sector === undefined
  ? 'sector unknown: judged beside every reference of the kind'
  : `sector ${sector}: judged beside ${count} references of the sector `
    + 'and general');

/** The references for a kind, sector and aspect: `entries` (id,
 * sectors, how the aspect stands and its pictures) in the order of the
 * floor list, and `pictures` of that aspect only (all of an entry's
 * pictures when no aspect is asked). An entry with no picture, or that
 * never studied the aspect, is left out. Without a sector the whole
 * list of the kind comes back and `sectorKnown` is false. */
export function referencesFor({ kind, sector, aspect } = {},
  raw = rawEvidenceNow()) {
  if (!floor.kinds.includes(kind)) throw new Error(`unknown kind ${kind}`);
  if (aspect !== undefined && !(floor.aspects[kind] ?? [])
    .includes(aspect)) {
    throw new Error(`unknown aspect ${aspect} for ${kind}`);
  }
  const by = new Map(entriesOf(raw).map((e) => [e.id, e]));
  const entries = [];
  for (const id of idsFor(kind, sector, raw)) {
    const e = by.get(id);
    if (!e || e.notSeen) continue;
    const a = aspect === undefined ? undefined : e.aspects?.[aspect];
    const pics = (aspect === undefined ? list(e.pictures)
      : list(a?.pictures)).filter((p) => typeof p === 'string');
    const stands = aspect === undefined ? 'pictures'
      : pics.length > 0 ? 'pictures'
        : typeof a?.absent === 'string' && a.absent.trim() ? 'absent'
          : null;
    if (stands === null || (stands === 'pictures' && pics.length === 0)) {
      continue;
    }
    entries.push({ id, sectors: [...e.sectors ?? []], aspect: stands,
      pictures: pics });
  }
  return { kind, sector: sector ?? null, sectorKnown: sector !== undefined,
    aspect: aspect ?? null, ids: entries.map((x) => x.id), entries,
    pictures: entries.flatMap((x) => x.pictures) };
}

/** The pictures the recapture unit's blank check lists as blank or
 * spinner (lab/w-hx-recapture/still-blank.md, or the file MF_BLANK_LIST
 * names). A line "- <part> <family>/<slug> <kind> <verdict>" is the
 * catalogue picture lab/w-hx-<part>/shots/<family>/<slug>/<kind>.png;
 * a picture path written in a line counts as itself. */
export function blankListNow(env = process.env) {
  const f = env.MF_BLANK_LIST
    ?? path.join(root, 'lab/w-hx-recapture/still-blank.md');
  if (!fs.existsSync(f)) return [];
  const text = fs.readFileSync(f, 'utf8');
  const rows = [...text.matchAll(
    /^- (\w+) ([\w-]+\/[\w.-]+) (desktop|phone) (?:blank|spinner)/gm)]
    .map((m) => `lab/w-hx-${m[1]}/shots/${m[2]}/${m[3]}.png`);
  const paths = [...text.matchAll(/[\w./-]+\.(?:webp|png|jpe?g)/g)]
    .map((m) => m[0]);
  return [...rows, ...paths];
}

/** Why an entry points at a picture marked blank: one line for each
 * picture of an entry, or of one of its aspects, that is on the list. */
export function blankProblems(raw, blank = blankListNow()) {
  const bad = new Set(blank);
  return entriesOf(raw).flatMap((e) => [
    ...list(e.pictures).map((p) => ['pictures', p]),
    ...Object.entries(e.aspects ?? {}).flatMap(([a, v]) =>
      list(v?.pictures).map((p) => [a, p]))]
    .filter(([, p]) => bad.has(p))
    .map(([a, p]) => `${e.id}: ${a} points at a blank picture ${p}`));
}
