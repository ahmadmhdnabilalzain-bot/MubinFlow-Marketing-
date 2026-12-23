// Clean a contact list before import: normalise, drop no-consent and
// opt-outs, remove duplicates. Usage: node dedupe-import.mjs in.csv [out.csv]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(
    head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

export function normaliseEmail(v) {
  const e = String(v || '').trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) ? e : '';
}

// UAE mobile: 5 then 8 digits after the country code 971.
export function normalisePhone(v) {
  let d = String(v || '').replace(/[^\d+]/g, '');
  d = d.replace(/^\+/, '').replace(/^00/, '');
  if (d.startsWith('971')) d = d.slice(3);
  else if (d.startsWith('0')) d = d.slice(1);
  return /^5\d{8}$/.test(d) ? `+971${d}` : '';
}

const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s));

const isOptOut = (r) => /^(yes|y|true|1)$/i.test(r.opt_out || '');
const keysOf = (r) => [normaliseEmail(r.email), normalisePhone(r.phone)]
  .filter(Boolean);
// An opt-out belongs to the person, not to the row that carries it: it
// spreads to every email and phone linked to that row.
function optedOut(rows) {
  const out = new Set(rows.filter(isOptOut).flatMap(keysOf));
  for (let size = -1; size !== out.size;) {
    size = out.size;
    for (const keys of rows.map(keysOf)) {
      if (keys.some((k) => out.has(k))) keys.forEach((k) => out.add(k));
    }
  }
  return out;
}
export function clean(rows) {
  const rep = { in: rows.length, kept: 0, duplicates: 0, noConsent: 0,
    optOut: 0, badEmail: 0, badPhone: 0 };
  const ok = [];
  const gone = optedOut(rows);
  for (const r of rows) {
    const email = normaliseEmail(r.email);
    const phone = normalisePhone(r.phone);
    if (r.email && !email) rep.badEmail++;
    if (r.phone && !phone) rep.badPhone++;
    if (isOptOut(r) || keysOf(r).some((k) => gone.has(k))) {
      rep.optOut++; continue;
    }
    if (!validDate(r.consent_date || '')) { rep.noConsent++; continue; }
    if (!email && !phone) continue;
    ok.push({ ...r, email, phone });
  }
  const byKey = new Map();
  const keys = [];
  for (const r of ok) {
    const hit = [r.email && 'e:' + r.email, r.phone && 'p:' + r.phone]
      .filter(Boolean).find((k) => byKey.has(k));
    if (!hit) {
      const idx = keys.length;
      keys.push(r);
      for (const k of [r.email && 'e:' + r.email, r.phone && 'p:' + r.phone])
        if (k) byKey.set(k, idx);
      continue;
    }
    rep.duplicates++;
    const idx = byKey.get(hit);
    if (r.consent_date > keys[idx].consent_date) {
      keys[idx] = { ...r, email: r.email || keys[idx].email,
        phone: r.phone || keys[idx].phone };
    }
    for (const k of [r.email && 'e:' + r.email, r.phone && 'p:' + r.phone])
      if (k) byKey.set(k, idx);
  }
  rep.kept = keys.length;
  return { kept: keys, report: rep };
}

export function toCsv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const esc = (v) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  return [cols.join(','), ...rows.map((r) =>
    cols.map((c) => esc(String(r[c] ?? ''))).join(','))].join('\n') + '\n';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [inp, out] = process.argv.slice(2);
  if (!inp) {
    console.error('usage: dedupe-import.mjs in.csv [out.csv]');
    process.exit(2);
  }
  const { kept, report } = clean(parseCsv(readFileSync(inp, 'utf8')));
  if (out) writeFileSync(out, toCsv(kept));
  console.log(JSON.stringify(report));
}
