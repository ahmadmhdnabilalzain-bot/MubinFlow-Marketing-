// Visual evidence gate (LEDGER 4ns, 4nu, 4nv): every reference of the
// four categories has pictures on disk (or is notSeen with a reason),
// is studied on every aspect, and has every page kind of its site map
// captured; a matrix row about looks is held, matched or beaten only
// with a side-by-side picture the lead reviewed; a notSeen reference is
// never scored as beaten.
import fs from 'node:fs';
import { referenceProblems } from './visual-aspects.mjs';

export const VISUAL_WORDS = ['design', 'visual', 'layout', 'card page',
  'portfolio', 'imagery', 'looks'];
const IMG = /\.(webp|jpe?g|png)$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Required references { id, category } from the rival files, the
 * floor sites of the contract, and the named references. */
export function requiredRefs({ brand, social, seo, category }, floor = [],
  named = []) {
  const out = [];
  const add = (cat) => (r) => out.push({ id: r.id, category: cat });
  (brand.rivals ?? []).forEach(add('brand'));
  (social.rivals ?? []).forEach(add('social'));
  (seo.rivals ?? []).forEach(add('seo'));
  for (const c of category.categories ?? []) {
    for (const a of c.accounts ?? []) {
      out.push({ id: typeof a === 'string' ? a : a.id ?? a.handle,
        category: 'social', siteOk: true });
    }
  }
  for (const id of [...floor, ...named]) out.push({ id, category: 'website' });
  return out;
}

/** Rows of the three matrices as { file, id, row, gapped }. */
export function matrixRows({ brandM, socialM, seoM }) {
  const rows = [];
  for (const r of brandM.rows) {
    rows.push({ file: 'brand', id: r.id, row: r, gapped: !!r.gap });
  }
  for (const r of socialM.rows) {
    rows.push({ file: 'social', id: r.id, row: r, gapped: !!r.gap });
  }
  const g = new Set((seoM.gaps ?? []).map((x) => x.row));
  for (const r of seoM.rows) {
    rows.push({ file: 'seo', id: r.id, row: r, gapped: g.has(r.id) });
  }
  return rows;
}

export function checkVisual(ev, required, matrices, now = Date.now(),
  exists = (p) => fs.existsSync(p)) {
  const out = [];
  const refs = {};
  for (const e of ev.entries ?? []) {
    if (refs[e.id]) out.push(`visual evidence ${e.id} twice`);
    refs[e.id] = e;
  }
  for (const { id, category, siteOk } of required) {
    const r = refs[id];
    if (!r) { out.push(`rival ${id} has no visual evidence`); continue; }
    // A category account may be seen through its own site (posts not
    // read), filed as a website capture with source "site".
    const viaSite = siteOk && r.source === 'site' && r.category === 'website';
    if (r.category !== category && !viaSite) {
      out.push(`reference ${id}: category ${r.category}, need ${category}`);
    }
  }
  for (const [id, r] of Object.entries(refs)) {
    out.push(...referenceProblems(id, r, exists));
  }
  for (const m of matrixRows(matrices)) {
    out.push(...checkRow(m, refs, now, exists));
  }
  return out;
}

function checkRow({ file, id, row, gapped }, refs, now, exists) {
  const out = [];
  const at = `${file} row ${id}`;
  for (const b of row.beaten ?? []) {
    const e = refs[b];
    if (!e || e.notSeen !== undefined) {
      out.push(`${at}: beaten ${b} but not seen`);
    }
  }
  if (!row.visual || gapped) return out; // an open gap is not held
  const v = row.visualEvidence;
  const pic = v?.picture ?? '';
  if (!/side-by-side/i.test(pic) || !IMG.test(pic) || !exists(pic)) {
    out.push(`${at}: a looks row needs an existing side-by-side ` +
      'picture to be held');
  }
  const t = Date.parse(v?.leadReviewed ?? '');
  if (!DATE.test(v?.leadReviewed ?? '') || !(t <= now)) {
    out.push(`${at}: a looks row needs a leadReviewed date`);
  }
  return out;
}

/** Rows whose capability text is about looks must carry the flag. */
export function unflaggedLooks(matrices) {
  const out = [];
  for (const m of matrixRows(matrices)) {
    const t = JSON.stringify(m.row.capability ?? m.row.what ?? '')
      .toLowerCase().replace(/[",]/g, ' ');
    const hit = VISUAL_WORDS.find((w) => t.includes(w));
    if (hit && !m.row.visual) {
      out.push(`${m.file} row ${m.id} is about looks (${hit}) `
        + 'and lacks visual: true');
    }
  }
  return out;
}
