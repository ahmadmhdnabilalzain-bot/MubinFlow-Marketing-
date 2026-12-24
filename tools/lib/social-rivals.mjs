// LEDGER 4nm: the fourteen social media rivals, the capability matrix
// and the measured table. Returns the faults; none means it holds.
import fs from 'node:fs';
import path from 'node:path';

export const RIVAL_HOSTS = ['feedbird.com', 'mixbloom.com',
  'lyfemarketing.com', '99dollarsocial.com', 'superside.com',
  'vaynermedia.com', 'wearesocial.com', 'jellyfish.com', 'monks.com',
  'ogilvy.com', 'edelman.com', 'whalar.com', 'viralnation.com',
  'ignitesocialmedia.com'];
export const MAX_AGE_DAYS = 30;
const DAY = 86_400_000;

const idOf = (host) => host.replace(/\.com$/, '');

/** Faults in the rivals file (the fourteen, each with pages read). */
export function checkRivalsFile(file) {
  const bad = [];
  const have = (file.rivals ?? []).map((r) => r.host);
  for (const h of RIVAL_HOSTS) {
    if (!have.includes(h)) bad.push(`rival ${h} is missing`);
  }
  for (const r of file.rivals ?? []) {
    if (!RIVAL_HOSTS.includes(r.host)) bad.push(`${r.host}: not named`);
    if (r.id !== idOf(r.host)) bad.push(`${r.host}: id is ${idOf(r.host)}`);
    if (!r.read?.length) bad.push(`${r.host}: no page read`);
    if (!r.offers || !r.plans) bad.push(`${r.host}: no offers or plans`);
  }
  return bad;
}

/** Faults in the matrix: a row a rival holds needs a holder of ours
 * (a file that exists) or a gap with a reason and a unit. */
export function checkMatrix(matrix, rivals, root) {
  const bad = [];
  const ids = rivals.rivals.map((r) => r.id);
  for (const id of ids) {
    if (!matrix.rivals.includes(id)) bad.push(`matrix drops rival ${id}`);
    const seen = matrix.rows.some((r) => r.rivals.includes(id));
    if (!seen) bad.push(`rival ${id} holds no matrix row`);
  }
  for (const r of matrix.rows) {
    for (const x of r.rivals) {
      if (!ids.includes(x)) bad.push(`${r.id}: unknown rival ${x}`);
    }
    if (r.rivals.length === 0) bad.push(`${r.id}: no rival holds it`);
    for (const f of r.ours) {
      if (!fs.existsSync(path.join(root, f))) bad.push(`${r.id}: ${f} gone`);
    }
    if (r.ours.length === 0 && !(r.gap?.reason && r.gap?.unit)) {
      bad.push(`${r.id}: held by a rival, no holder of ours, no gap`);
    }
    if (r.gap && !(r.gap.reason && r.gap.unit)) {
      bad.push(`${r.id}: a gap needs a reason and a unit`);
    }
  }
  return bad;
}

/** Faults in the measured table: fresh, one row per rival, the run
 * file kept. */
export function checkMeasure(m, rivals, root, now = Date.now()) {
  const bad = [];
  const age = (now - Date.parse(m.measuredOn)) / DAY;
  if (Number.isNaN(age)) bad.push('measuredOn is not a date');
  else if (age > MAX_AGE_DAYS) {
    bad.push(`measured table is ${Math.floor(age)} days old`);
  }
  else if (age < 0) bad.push('measuredOn is in the future');
  for (const r of rivals.rivals) {
    const row = m.rows.find((x) => x.rival === r.id);
    if (!row) { bad.push(`measured table has no row for ${r.id}`); continue; }
    if (!row.entry || !row.top) bad.push(`${r.id}: needs entry and top`);
    if (!row.weBeat || !row.notYet) bad.push(`${r.id}: needs verdicts`);
  }
  if (!fs.existsSync(path.join(root, m.runFile ?? 'none'))) {
    bad.push(`run file ${m.runFile} is not kept`);
  }
  return bad;
}
