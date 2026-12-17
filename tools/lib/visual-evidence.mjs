// Visual evidence gate (LEDGER 4ns): every rival in the brand, social,
// SEO and category studies has pictures on disk or is marked notSeen;
// a matrix row about looks is held, matched or beaten only with a
// side-by-side picture the lead reviewed; a notSeen rival is never
// scored as beaten.
import fs from 'node:fs';

export const VISUAL_WORDS = ['design', 'visual', 'layout', 'card page',
  'portfolio', 'imagery', 'looks'];
const IMG = /\.(webp|jpe?g|png)$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Rival ids from the four rival files (category accounts too). */
export function rivalIds({ brand, social, seo, category }) {
  const ids = [];
  for (const f of [brand, social, seo]) {
    for (const r of f.rivals ?? []) ids.push(r.id);
  }
  for (const c of category.categories ?? []) {
    for (const a of c.accounts ?? []) {
      ids.push(typeof a === 'string' ? a : a.id ?? a.handle);
    }
  }
  return ids;
}

function checkEntry(e, exists) {
  const out = [];
  const at = `visual evidence ${e.id}`;
  if (e.notSeen) {
    if (!String(e.notSeen.reason ?? '').trim()) {
      out.push(`${at}: notSeen needs a reason`);
    }
    if ((e.pages ?? []).length) {
      out.push(`${at}: notSeen but pictures are listed`);
    }
    return out;
  }
  if (!DATE.test(e.date ?? '')) out.push(`${at}: no capture date`);
  const pics = (e.pages ?? []).flatMap((p) => p.pictures ?? []);
  if (!pics.length) out.push(`${at}: no pictures and not notSeen`);
  for (const p of pics) {
    if (!IMG.test(p) || !exists(p)) {
      out.push(`${at}: picture ${p} is missing`);
    }
  }
  const n = e.notes?.length ?? 0;
  if (n < 3 || n > 6) out.push(`${at}: ${n} notes, need 3 to 6`);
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

export function checkVisual(ev, rivals, matrices, now = Date.now(),
  exists = (p) => fs.existsSync(p), refs = []) {
  const out = [];
  const byId = new Map();
  for (const e of ev.entries ?? []) {
    if (byId.has(e.id)) out.push(`visual evidence ${e.id} twice`);
    byId.set(e.id, e);
    out.push(...checkEntry(e, exists));
  }
  for (const id of [...rivalIds(rivals), ...refs]) {
    if (!byId.has(id)) out.push(`rival ${id} has no visual evidence`);
  }
  for (const m of matrixRows(matrices)) {
    out.push(...checkRow(m, byId, now, exists));
  }
  return out;
}

function checkRow({ file, id, row, gapped }, byId, now, exists) {
  const out = [];
  const at = `${file} row ${id}`;
  for (const b of row.beaten ?? []) {
    const e = byId.get(b);
    if (!e || e.notSeen) out.push(`${at}: beaten ${b} but not seen`);
  }
  if (!row.visual) return out;
  if (gapped) return out; // an open gap is not held, matched or beaten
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
