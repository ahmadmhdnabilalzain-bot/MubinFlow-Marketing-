// The floor of the whole reference list in the coded flow (LEDGER 4nt,
// 4lc): nothing visual is shown to the owner or a client, or delivered,
// without a passing verdict beside every reference of its kind that
// has pictures. The rule is the contract's (marketing-floor-all.ts); a
// test holds the two together. Nothing here judges.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { idsFor } from './reference-index.mjs';
import { verdictCounts } from './verdict-void.mjs';
import { videoEvidence } from './video-floor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const floor = JSON.parse(fs.readFileSync(path.join(root,
  'org/reference-floor.json'), 'utf8'));
const list = (v) => (Array.isArray(v) ? v : []);
const rubric = JSON.parse(fs.readFileSync(path.join(root,
  'org/cd-rubric.json'), 'utf8'));

/** Whether a verdict is short of the creative director's rubric (LEDGER
 * 4oh): none from the day it was asked for, or one that fails. Same
 * rule as the contract's `marketingCdGateProblems`. */
export const rubricMissing = (v) => {
  if (v.cd === undefined) {
    return (rubric.kinds[v.kind] ?? []).length > 0
      && (v.at ?? '') >= rubric.from;
  }
  return !v.cd.pass;
};

/** The ids of the references a kind of piece is judged beside. With a
 * sector (LEDGER 4oq): that sector's references and the general ones;
 * an unknown sector throws. With none, the whole list of the kind. */
export const referencesOf = (kind, sector, raw) => idsFor(kind, sector,
  raw);

/** The kind of piece a document's artifact makes, or null. */
export const kindOfArtifact = (artifact) => floor.artifacts[artifact]
  ?? null;

/** The aspects a kind of piece is judged on (LEDGER 4nu). */
export const aspectsOf = (kind) => floor.aspects[kind] ?? [];
/** The aspects the ten points do not score: scored beside them. */
export const POINT = { imagery: 'imagery', type: 'type', colour: 'colour',
  layout: 'layout', motion: 'motion', menus: 'navigation',
  interaction: 'interaction', speed: 'speed', phone: 'phone' };

/** One entry's pictures, with `aspects` (pictures or absent, by aspect)
 * and `aspectPictures` on the list. An entry marked notSeen has none. */
function picturesOf(e) {
  const pics = e?.notSeen ? [] : list(e?.pictures)
    .filter((p) => typeof p === 'string');
  const aspects = {};
  const aspectPictures = [];
  for (const [a, v] of Object.entries(e?.aspects ?? {})) {
    const ps = list(v?.pictures).filter((p) => typeof p === 'string');
    if (ps.length > 0) { aspects[a] = 'pictures'; aspectPictures.push(...ps); }
    else if (typeof v?.absent === 'string' && v.absent.trim()) {
      aspects[a] = 'absent';
    }
  }
  return Object.assign(pics, { aspects, aspectPictures });
}

/** org/visual-evidence.json as id to picture paths (a reference with
 * none is left out, so it is not seen). */
export function evidenceOf(raw) {
  const refs = raw?.entries ?? raw?.references;
  const rows = Array.isArray(refs) ? refs.map((r) => [String(r?.id), r])
    : Object.entries(refs ?? {});
  const flat = (r) => (Array.isArray(r?.pages) ? { ...r, pictures:
    r.pages.flatMap((p) => list(p?.pictures)) } : r);
  return Object.fromEntries(rows.map(([id, r]) => [id,
    picturesOf(flat(r))]).filter(([, p]) => p.length > 0));
}

/** The aspects the owner's own captures hold, from
 * lab/owner-captures/<id>/aspects.json, given to the reference whose id
 * is that id or starts with `<id>.` (looka to looka.com). */
function ownerAspects(evidence,
  base = path.join(root, 'lab/owner-captures')) {
  if (!fs.existsSync(base)) return evidence;
  for (const d of fs.readdirSync(base)) {
    const f = path.join(base, d, 'aspects.json');
    if (!fs.existsSync(f)) continue;
    const a = JSON.parse(fs.readFileSync(f, 'utf8'));
    const id = Object.keys(evidence).find((k) => k === a.id
      || k.startsWith(`${a.id}.`));
    if (!id) continue;
    const merged = picturesOf({ pictures: [...evidence[id]],
      aspects: { ...a.aspects } });
    evidence[id].aspects = { ...merged.aspects, ...evidence[id].aspects };
    evidence[id].aspectPictures = merged.aspectPictures.map(
      (p) => path.join(base, d, p));
  }
  return evidence;
}

/** The evidence on file now; none when the file is missing. */
export function evidenceNow(env = process.env) {
  const f = env.MF_VISUAL_EVIDENCE
    ?? path.join(root, 'org/visual-evidence.json');
  if (!fs.existsSync(f)) return {};
  return { ...videoEvidence(floor, aspectsOf, root), ...ownerAspects(
    evidenceOf(JSON.parse(fs.readFileSync(f, 'utf8')))) };
}

/** A picture's version: what its bytes are, so a swapped file has no
 * verdict. */
export const pictureVersion = (file) => 'sha256:' + crypto
  .createHash('sha256').update(fs.readFileSync(file)).digest('hex')
  .slice(0, 16);

/** Why a verdict does not cover the references that have pictures now. */
export function coverageProblems(v, evidence, unreachable = floor
  .unreachable, sector = undefined) {
  // beside the sector's own references (5af): their count alone decides
  if (v.basis === 'bar') {
    return list(v.references).length >= 3 ? [] : ['a page is judged beside '
      + 'at least 3 of the sector\'s references'];
  }
  const all = referencesOf(v.kind, sector);
  const have = list(v.references).map((r) => r.id);
  const out = [];
  const seen = all.filter((id) => (evidence[id] ?? []).length > 0);
  for (const id of seen) {
    const lack = aspectsOf(v.kind).filter((a) => evidence[id].aspects?.[a]
      === undefined);
    if (lack.length > 0) out.push(`category not closed: ${id} lacks `
      + lack.join(', '));
  }
  for (const a of aspectsOf(v.kind)) {
    const shown = list(v.references).filter((r) => evidence[r.id]
      ?.aspects?.[a] === 'pictures');
    if (shown.length === 0) continue;
    if (POINT[a]) {
      if (v.ours?.[POINT[a]] === null) out.push(`${a} (${POINT[a]}) was `
        + 'not judged on ours');
      continue;
    }
    const got = v.aspects?.[a];
    if (got?.ours == null) out.push(`${a} was not judged on ours`);
    const gap = shown.filter((r) => got?.refs?.[r.id] == null);
    if (gap.length > 0) out.push(`${a} was not judged on ${gap
      .map((r) => r.id).join(', ')}`);
  }
  const missing = seen.filter((id) => !have.includes(id));
  if (missing.length > 0) out.push(`not judged beside: ${missing.join(', ')}`);
  const unseen = all.filter((id) => !seen.includes(id)
    && !unreachable.includes(id) && !list(v.notSeen).includes(id)
    && !have.includes(id));
  if (unseen.length > 0) out.push(`not seen and not named: ${unseen
    .join(', ')}`);
  return out;
}

/** Why a piece may not be shown or delivered; [] when a verdict of its
 * kind and subject (and version, unless `version` is null) passed and
 * covers every reference with pictures. Same rule as the contract's
 * `marketingVisualShownProblems`. */
export function visualShownProblems(verdicts, want, evidence, at,
  unreachable = floor.unreachable) {
  const name = `${want.kind} ${want.subject} ${want.version ?? ''}`
    .trim();
  const own = list(verdicts).filter((v) => v.kind === want.kind
    && v.subject === want.subject && v.outcome === 'pass'
    && verdictCounts(v) && !rubricMissing(v)
    && (want.version === null || v.version === want.version));
  if (own.length === 0) return [`floor of the whole list: ${name} has `
    + `no passing verdict; it is not ${at}`];
  const gaps = own.map((v) => coverageProblems(v, evidence, unreachable,
    want.sector));
  if (gaps.some((g) => g.length === 0)) return [];
  return [`floor of the whole list: the passing verdict of ${name} is `
    + `out of date (${gaps[0].join('; ')}); it is not ${at}`];
}
