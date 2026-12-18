// Look references up by kind, business sector and aspect (LEDGER 4oq),
// so an agent or a judge reads the few that fit a job instead of every
// reference. Each entry of org/visual-evidence.json carries `sectors`:
// ids from the sector list, never empty, never `general`. An unknown
// kind, sector or aspect throws; there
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
/** Film references (LEDGER 4ov): a quality reference for video that
 * serves every sector; its evidence is its motion note. */
export const filmIds = new Set(floor.groups.flatMap((g) =>
  g.references.filter((r) => r.note).map((r) => r.id)));

/** There is no `general` sector (LEDGER 4pg): a label of it fails. */
export const NOT_A_SECTOR = 'general';
const ADDED = 'org/sector-additions.json';

/** The sector ids now: the 22 of the sector guideline study and any
 * sector the flow has added for an order (LEDGER 4pi; org/sector-
 * additions.json). The list is open, read each time it is asked. */
export function sectorsNow(root0 = root, env = process.env) {
  const f = env.MF_SECTOR_ADDITIONS ?? path.join(root0, ADDED);
  const added = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    .sectors.map((s) => s.sector) : [];
  return [...read('org/floor-guidelines.json').sectors
    .map((s) => s.sector), ...added];
}
/** Adds a sector for an order whose client is outside the list (LEDGER
 * 4pi): kept with the client's words, marked as needing guidelines and
 * references. A sector already on the list is left as it is. */
export function addSector({ sector, words, order }, env = process.env) {
  if (sectorProblem(sector).length === 0) return false;
  if (sector === NOT_A_SECTOR || !/^[a-z][a-z0-9-]{1,40}$/.test(sector)) {
    throw new Error(`not a sector id: ${sector}`);
  }
  const f = env.MF_SECTOR_ADDITIONS ?? path.join(root, ADDED);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.sectors.push({ sector, words, order, needs: ['guidelines',
    'references'] });
  fs.writeFileSync(f, JSON.stringify(j, null, 1) + '\n');
  return true;
}

/** The 22 study sectors alone (the added ones come from sectorsNow). */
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
export function sectorProblems(raw, known = sectorsNow()) {
  const ok = new Set(known);
  return entriesOf(raw).filter((e) => !e?.retired).flatMap((e) => {
    const s = e?.sectors;
    if (!Array.isArray(s) || s.length === 0) {
      return [`${e?.id}: no sectors`];
    }
    const out = s.filter((x) => !ok.has(x)).map((x) =>
      `${e.id}: ${x === NOT_A_SECTOR ? 'general is not a sector'
        : `unknown sector ${x}`}`);
    if (new Set(s).size !== s.length) out.push(`${e.id}: a sector twice`);
    return out;
  });
}

/** Why the sector a signed intake carries is not acceptable: it needs
 * the client's own words, and an id on the list, or a new kebab-case id
 * marked `sectorNew` (LEDGER 4pi); never `general`. */
export function intakeSectorProblems(s) {
  const out = [];
  if (typeof s?.sectorWords !== 'string' || !s.sectorWords.trim()) {
    out.push('no sectorWords: the client\'s own words are kept');
  }
  if (s?.sector === undefined) return [...out, ...sectorProblem(undefined)];
  if (s.sector === NOT_A_SECTOR) return [...out, 'general is not a sector'];
  const known = sectorsNow().includes(s.sector);
  if (known && s.sectorNew === true) out.push('sectorNew on a sector we '
    + 'hold');
  if (!known && !(s.sectorNew === true
    && /^[a-z][a-z0-9-]{1,40}$/.test(s.sector))) {
    out.push(`unknown sector ${s.sector}: a new one is a kebab-case id `
      + 'with sectorNew');
  }
  return out;
}

/** Why a sector given at onboarding is not one; [] when it is one of
 * the 22 sector ids or `general`. A job has exactly one. */
export const sectorProblem = (sector) => (sector === undefined
  ? ['no sector: the client\'s business sector is not given']
  : sector === NOT_A_SECTOR ? ['general is not a sector']
    : sectorsNow().includes(sector) ? []
      : [`unknown sector ${sector}`]);

function checkSector(sector) {
  const bad = sectorProblem(sector);
  if (bad.length > 0) throw new Error(bad[0].replace('no sector: ', ''));
}

/** Whether an entry serves a sector: it names it. */
function serves(e, sector) {
  if (!Array.isArray(e?.sectors) || e.sectors.length === 0) {
    throw new Error(`${e?.id}: no sectors`);
  }
  return e.sectors.includes(sector);
}

/** The ids of a kind for one sector, only its own; the whole list of
 * the kind when the sector is not given. */
export function idsFor(kind, sector, raw = rawEvidenceNow()) {
  const by = new Map(entriesOf(raw).map((e) => [e.id, e]));
  // an entry retired for want of a sector is skipped (LEDGER 4pg)
  const ids = idsOfKind(kind).filter((id) => !by.get(id)?.retired);
  if (sector === undefined) return ids;
  checkSector(sector);
  return ids.filter((id) => filmIds.has(id)
    || (by.has(id) && serves(by.get(id), sector)));
}

/** What a verdict says of the sector it was judged for. */
export const sectorNote = (sector, count) => (sector === undefined
  ? 'sector unknown: judged beside every reference of the kind'
  : `sector ${sector}: judged beside ${count} references of the sector`);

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

/** Why an order may not move on for want of a sector (LEDGER 4ph,
 * 4pi): it has none, or its sector is new and its guidelines and
 * references have not been gathered, so makers must not start. */
export function sectorReadyProblems(order, raw = rawEvidenceNow(),
  env = process.env) {
  const bad = sectorProblem(order?.sector);
  if (bad.length > 0) return [`order: ${bad[0]}; it cannot move on`];
  if (order.sectorNew !== true) return [];
  const f = env.MF_SECTOR_ADDITIONS ?? path.join(root, ADDED);
  const row = JSON.parse(fs.readFileSync(f, 'utf8')).sectors.find((x) =>
    x.sector === order.sector);
  const refs = entriesOf(raw).some((e) => list(e.sectors)
    .includes(order.sector));
  if (row === undefined || row.needs.length === 0) return [];
  return [`order: sector ${order.sector} is new;`
    + ` its ${row.needs.join(' and ')} must be gathered before makers `
    + `start${refs ? '' : ' (no reference carries it yet)'}`];
}
