// Aspects and page kinds of a studied reference (LEDGER 4nu, 4nv): every
// reference is studied on all fifteen aspects, each with evidence or an
// absent reason, and on every page kind its site map shows.
import fs from 'node:fs';

export const ASPECTS = ['copy', 'imagery', 'type', 'colour', 'layout',
  'motion', 'icons', 'texture', 'templates', 'menus', 'interaction',
  'forms', 'arabic', 'speed', 'phone'];
export const CATEGORIES = ['website', 'seo', 'brand', 'social', 'app'];
const IMG = /\.(webp|jpe?g|png)$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const exists = (p) => fs.existsSync(p);
/** A recording is more than an empty file. */
const big = (p) => !fs.existsSync(p) || fs.statSync(p).size > 2000;

/** A picture is a path, or { path, source: "owner" }. */
export const picPath = (p) => (typeof p === 'string' ? p : p?.path ?? '');
const text = (v) => {
  if (Array.isArray(v)) return v.join(' ');
  if (v && typeof v === 'object') return text(v.reason);
  return String(v ?? '');
};

function aspectProblems(at, a, name, ex) {
  const out = [];
  if (a === undefined) return [`${at}: aspect ${name} is missing`];
  if (a.absent !== undefined) {
    return text(a.absent).trim() ? []
      : [`${at}: aspect ${name} is absent with no reason`];
  }
  const pics = a.pictures ?? [];
  if (!pics.length) out.push(`${at}: aspect ${name} has no pictures`);
  for (const p of pics) {
    const f = picPath(p);
    if (!IMG.test(f) || !ex(f)) {
      out.push(`${at}: aspect ${name} picture ${f} is missing`);
    }
  }
  const n = a.notes?.length ?? 0;
  if (n < 2 || n > 4) out.push(`${at}: aspect ${name} has ${n} notes, `
    + 'need 2 to 4');
  if (name === 'motion' && !(a.video && ex(a.video) && big(a.video))) {
    out.push(`${at}: aspect motion has no recording on disk`);
  }
  return out;
}

/** Page kinds the site map shows must each be captured or excused. */
export const pagesByKind = (ref) => Object.fromEntries(
  (ref.pages ?? []).map((p) => [p.kind ?? p.label, p]));

function kindProblems(at, ref, ex) {
  const out = [];
  const pages = pagesByKind(ref);
  for (const [k, n] of Object.entries(ref.mapKinds ?? {})) {
    if (!n) continue;
    if (!pages[k] && !text(ref.missingKinds?.[k]).trim()) {
      out.push(`${at}: page kind ${k} is in the map but not captured`);
    }
  }
  for (const [k, p] of Object.entries(pages)) {
    if (!(p.url && p.pictures?.length)) {
      out.push(`${at}: page ${k} has no pictures`);
    }
    for (const f of (p.pictures ?? []).map(picPath)) {
      if (!ex(f)) out.push(`${at}: page ${k} picture ${f} is missing`);
    }
  }
  if (!pages.home && !text(ref.missingKinds?.home).trim()) {
    out.push(`${at}: no home page and no reason`);
  }
  return out;
}

export function referenceProblems(id, ref, ex = exists) {
  const at = `reference ${id}`;
  const out = [];
  if (!CATEGORIES.includes(ref.category)) {
    out.push(`${at}: category ${ref.category} is not a known category`);
  }
  if (ref.notSeen !== undefined) {
    if (!text(ref.notSeen).trim()) out.push(`${at}: notSeen has no reason`);
    return out;
  }
  if (!DATE.test(ref.date ?? '')) out.push(`${at}: no capture date`);
  out.push(...kindProblems(at, ref, ex));
  for (const name of ASPECTS) {
    out.push(...aspectProblems(at, ref.aspects?.[name], name, ex));
  }
  for (const k of Object.keys(ref.aspects ?? {})) {
    if (!ASPECTS.includes(k)) out.push(`${at}: unknown aspect ${k}`);
  }
  return out;
}
