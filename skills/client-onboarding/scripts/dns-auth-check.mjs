#!/usr/bin/env node
// Reads pasted SPF and DMARC TXT strings and lists what a senior checks.
// Run: node dns-auth-check.mjs --spf "v=spf1 include:_spf.google.com ~all"
//        [--spf "second record"] --dmarc "v=DMARC1; p=none; rua=mailto:a@b.ae"
// Exit code 1 when any ERROR is found.
const LOOKUP = /^(include:|a(:|\/|$)|mx(:|\/|$)|ptr|exists:|redirect=)/i;

export function checkSpf(records) {
  const out = [];
  const spf = records.filter((r) => /^\s*v=spf1\b/i.test(r));
  if (spf.length === 0) {
    out.push({ level: 'ERROR', msg: 'no SPF record (v=spf1) found' });
    return out;
  }
  if (spf.length > 1) {
    const n = spf.length;
    out.push({ level: 'ERROR', msg: `${n} SPF records: merge to one` });
  }
  const terms = spf[0].trim().split(/\s+/).slice(1);
  const bare = terms.map((t) => t.replace(/^[+\-~?]/, ''));
  const lookups = bare.filter((t) => LOOKUP.test(t)).length;
  const includes = bare.filter((t) => /^include:/i.test(t)).length;
  if (includes > 10) {
    out.push({ level: 'ERROR', msg: `${includes} include tags: limit is 10` });
  }
  if (lookups > 10) {
    out.push({ level: 'ERROR', msg: `${lookups} DNS lookups: limit is 10` });
  } else if (lookups >= 8) {
    const msg = `${lookups} lookups: near the limit of 10`;
    out.push({ level: 'WARN', msg });
  }
  const all = terms.find((t) => /^[+\-~?]?all$/i.test(t));
  if (!all) out.push({ level: 'WARN', msg: 'no all mechanism at the end' });
  else if (/^(\+|\?)?all$/i.test(all)) {
    out.push({ level: 'ERROR', msg: `${all} lets any server send` });
  } else if (terms[terms.length - 1] !== all) {
    const msg = 'all is not the last term; later terms ignored';
    out.push({ level: 'WARN', msg });
  }
  return out;
}

export function parseTags(text) {
  const tags = {};
  for (const part of text.split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    tags[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
  }
  return tags;
}

export function checkDmarc(text) {
  const out = [];
  if (!text || !/^\s*v=DMARC1\b/i.test(text)) {
    return [{ level: 'ERROR', msg: 'no DMARC record (v=DMARC1) found' }];
  }
  const t = parseTags(text);
  if (!t.p) return [{ level: 'ERROR', msg: 'DMARC record has no p= policy' }];
  const p = t.p.toLowerCase();
  if (!['none', 'quarantine', 'reject'].includes(p)) {
    out.push({ level: 'ERROR', msg: `p=${t.p} is not a valid policy` });
  }
  if (p === 'none') {
    out.push({ level: 'INFO', msg: 'p=none: monitoring only; plan the ramp' });
  }
  if (!t.rua) out.push({ level: 'WARN', msg: 'no rua= report address' });
  else if (!/^mailto:/i.test(t.rua.split(',')[0].trim())) {
    out.push({ level: 'ERROR', msg: 'rua must start with mailto:' });
  }
  out.push(...checkStaging(t, p));
  return out;
}

// RFC 9989 removed pct; t=y asks receivers for one level lower.
function checkStaging(t, p) {
  const out = [];
  if (t.pct !== undefined) {
    out.push({ level: 'WARN', msg: `pct=${t.pct} is not in RFC 9989; ` +
      'use t=y to stage; some receivers still read pct' });
  }
  if (t.t !== undefined && !['y', 'n'].includes(t.t.toLowerCase())) {
    out.push({ level: 'ERROR', msg: `t=${t.t} must be y or n` });
  } else if (t.t?.toLowerCase() === 'y' && p === 'none') {
    out.push({ level: 'INFO', msg: 't=y has no effect with p=none' });
  }
  if (t.sp?.toLowerCase() === 'none' && p !== 'none') {
    out.push({ level: 'WARN', msg: 'sp=none: subdomains are not enforced' +
      ' and BIMI will not show' });
  }
  return out;
}

export function report(spfRecords, dmarc) {
  return [
    ...checkSpf(spfRecords).map((r) => ({ ...r, where: 'SPF' })),
    ...checkDmarc(dmarc).map((r) => ({ ...r, where: 'DMARC' })),
  ];
}

function main(argv) {
  const spf = [];
  let dmarc = '';
  for (let i = 0; i < argv.length; i += 2) {
    if (argv[i] === '--spf') spf.push(argv[i + 1] ?? '');
    else if (argv[i] === '--dmarc') dmarc = argv[i + 1] ?? '';
    else { console.error('usage: --spf "..." --dmarc "..."'); return 2; }
  }
  const rows = report(spf, dmarc);
  for (const r of rows) console.log(`${r.level} ${r.where}: ${r.msg}`);
  if (rows.length === 0) console.log('OK: no findings');
  return rows.some((r) => r.level === 'ERROR') ? 1 : 0;
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
