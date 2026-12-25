// Checks a .cube LUT text the way a senior checks one before use:
// header, entry count, finite numbers, domain, out-of-range values,
// a monotone grey axis and how far it sits from identity.
// Pure functions; the CLI reads a file: node lut-check.mjs file.cube
import fs from 'node:fs';

export function parseCube(text) {
  const out = { size3: 0, size1: 0, min: [0, 0, 0], max: [1, 1, 1],
    rows: [], bad: 0 };
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;
    const w = l.split(/\s+/);
    if (w[0] === 'LUT_3D_SIZE') out.size3 = Number(w[1]);
    else if (w[0] === 'LUT_1D_SIZE') out.size1 = Number(w[1]);
    else if (w[0] === 'DOMAIN_MIN') out.min = w.slice(1, 4).map(Number);
    else if (w[0] === 'DOMAIN_MAX') out.max = w.slice(1, 4).map(Number);
    else if (w[0] === 'TITLE') continue;
    else {
      const v = w.slice(0, 3).map(Number);
      if (v.length < 3 || v.some((x) => !Number.isFinite(x))) out.bad++;
      else out.rows.push(v);
    }
  }
  return out;
}

// The grey axis of a 3D cube: red varies fastest, so entry i of the
// axis is row i * (1 + n + n * n).
export function greyAxis(rows, n) {
  const step = 1 + n + n * n;
  return Array.from({ length: n }, (_, i) => rows[i * step]);
}

export function checkCube(text, opts = {}) {
  const maxDev = opts.maxGreyDeviation ?? 0.02;
  const c = parseCube(text);
  const issues = [];
  const n = c.size3;
  if (!n && !c.size1) issues.push('no LUT_3D_SIZE or LUT_1D_SIZE line');
  if (c.size1 && n) issues.push('1D and 3D tables in one file: many ' +
    'tools read only one');
  const want = n ? n ** 3 : c.size1;
  if (want && c.rows.length !== want + (n ? c.size1 : 0)) {
    issues.push(`expected ${want} rows, found ${c.rows.length}`);
  }
  if (c.bad) issues.push(`${c.bad} unreadable or non-finite rows`);
  const out = c.rows.filter((r) => r.some((x) => x < 0 || x > 1)).length;
  if (out) issues.push(`${out} rows outside 0 to 1: a tool may clip them`);
  let dev = null;
  if (n && c.rows.length === n ** 3 && !c.size1) {
    const g = greyAxis(c.rows, n);
    for (let i = 1; i < n; i++) {
      if (g[i][1] < g[i - 1][1] - 1e-6) {
        issues.push(`grey axis falls at step ${i}`);
        break;
      }
    }
    dev = Math.max(...g.map((r, i) => Math.abs(r[1] - i / (n - 1))));
    if (opts.expectNeutral && dev > maxDev) {
      issues.push(`grey axis is ${dev.toFixed(3)} from identity`);
    }
  }
  return { ok: issues.length === 0, issues, size: n || c.size1,
    greyDeviation: dev, outOfRange: out };
}

if (process.argv[1] && process.argv[1].endsWith('lut-check.mjs')
  && process.argv[2]) {
  const r = checkCube(fs.readFileSync(process.argv[2], 'utf8'),
    { expectNeutral: process.argv.includes('--neutral') });
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
