// LEDGER 4nj: the five search rivals, the capability matrix and the
// measured table. A row a rival holds needs a holder of ours (a file
// that exists and says the thing) or an open or declined gap with a
// reason and the unit that would close it. Long strings in the JSON
// may be split over lines (an array of lines); `text` joins them.
import fs from 'node:fs';
import path from 'node:path';

export const RIVAL_HOSTS = ['seosherpa.com', 'ayrank.com',
  'digitalgravity.ae', 'seotechexperts.ae', 'mutant.ae'];
export const OWN_HOST = 'mubinflow.ae';
const DAY = 86400000;

export const text = (v) => Array.isArray(v) ? v.map(text).join(' ')
  : String(v ?? '');
const blank = (v) => text(v).trim() === '';

function rivalProblems(rivals) {
  const e = [];
  const hosts = rivals.map((r) => r.host);
  for (const h of RIVAL_HOSTS) {
    if (!hosts.includes(h)) e.push(`rival dropped: ${h}`);
  }
  for (const h of hosts) {
    if (!RIVAL_HOSTS.includes(h)) e.push(`unknown rival: ${h}`);
  }
  for (const r of rivals) {
    if (!r.pagesRead?.length) e.push(`${r.id}: no pages read`);
    for (const k of ['services', 'method', 'pricing'])
      if (blank(r[k])) e.push(`${r.id}: no ${k}`);
  }
  return e;
}

function holderProblems(row, read, exists) {
  const e = [];
  for (const h of row.ours) {
    if (!['pack', 'code'].includes(h.kind)) {
      e.push(`${row.id}: holder kind ${h.kind}`);
    } else if (!exists(h.path)) {
      e.push(`${row.id}: holder missing ${h.path}`);
    } else if (!read(h.path).toLowerCase()
      .includes(String(h.needle).toLowerCase())) {
      e.push(`${row.id}: ${h.path} does not say "${h.needle}"`);
    }
  }
  return e;
}

function rowProblems(m, ids, read, exists) {
  const e = [];
  const gaps = m.gaps ?? [];
  for (const g of gaps) {
    if (!['open', 'declined'].includes(g.status)) {
      e.push(`gap ${g.id}: status ${g.status}`);
    }
    if (blank(g.reason) || blank(g.unit)) {
      e.push(`gap ${g.id}: needs a reason and a unit`);
    }
  }
  const seen = new Set();
  for (const r of m.rows) {
    if (seen.has(r.id)) e.push(`row ${r.id} listed twice`);
    seen.add(r.id);
    if (!r.heldBy?.length) e.push(`${r.id}: no rival holds it`);
    for (const h of r.heldBy ?? []) {
      if (!ids.includes(h)) e.push(`${r.id}: unknown rival ${h}`);
    }
    e.push(...holderProblems(r, read, exists));
    const open = gaps.some((g) => g.row === r.id);
    if (r.ours.length === 0 && !open) {
      e.push(`${r.id}: held by a rival, no holder of ours, no gap`);
    }
  }
  for (const g of gaps) {
    if (!seen.has(g.row)) e.push(`gap ${g.id}: no row ${g.row}`);
  }
  for (const id of ids) {
    if (!m.rows.some((r) => r.heldBy?.includes(id))) {
      e.push(`rival ${id} holds no row`);
    }
  }
  return e;
}

const STALE = 'measured table is older than 30 days';

export function measuredProblems(t, now) {
  const e = [];
  const on = Date.parse(t?.measuredOn ?? '');
  if (Number.isNaN(on)) return ['measured table has no date'];
  if (on > now + DAY) e.push('measured table is dated in the future');
  if (now - on > 30 * DAY) e.push(STALE);
  for (const h of [...RIVAL_HOSTS, OWN_HOST]) {
    const row = (t.rows ?? []).find((r) => r.host === h);
    if (!row) e.push(`measured table has no row for ${h}`);
    else if (!row.speed || 'error' in row.speed) {
      e.push(`measured table has no speed for ${h}`);
    }
  }
  return e;
}

/** All problems of the rivals file, the matrix and the table. */
export function checkSeoRivals({ rivals, matrix, measured, now, root }) {
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  const exists = (p) => fs.existsSync(path.join(root, p));
  const list = rivals.rivals ?? [];
  const ids = list.map((r) => r.id);
  return [...rivalProblems(list),
    ...rowProblems(matrix, ids, read, exists),
    ...measuredProblems(measured, now)];
}

/** For the command: the age of the table warns, the rest fails. */
export function seoRivalsReport(input) {
  const all = checkSeoRivals(input);
  return { problems: all.filter((p) => p !== STALE),
    warnings: all.filter((p) => p === STALE) };
}
