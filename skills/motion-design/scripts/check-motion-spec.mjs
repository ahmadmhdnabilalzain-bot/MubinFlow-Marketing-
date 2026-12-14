#!/usr/bin/env node
// Checks a motion spec against the catalogue's ranges (catalogue-ranges.mjs):
// unknown technique, duration outside the range, an easing the technique
// does not use, a duration on a scroll-linked move, an exit longer than 80
// per cent of its entrance, and a missing reduced-motion variant.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import RANGES from './catalogue-ranges.mjs';

const TOL = 0.03;
const KEYWORDS = { 'ease-out': 'out-quart', 'ease-in-out': 'in-out',
  linear: 'linear' };

export function loadRanges() {
  return RANGES;
}

// Turns a token, a CSS keyword or a cubic-bezier() string into a token name,
// or null when it matches none of the catalogue's curves.
export function easingToken(value, ranges) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase().replace(/\s+/g, '');
  if (ranges.easings[v] !== undefined) return v;
  if (KEYWORDS[v]) return KEYWORDS[v];
  if (v.startsWith('steps(')) return 'steps';
  if (v.startsWith('spring')) return 'spring';
  const m = v.match(/^cubic-bezier\(([^)]+)\)$/);
  if (!m) return null;
  const n = m[1].split(',').map(Number);
  for (const [name, def] of Object.entries(ranges.easings)) {
    const d = def.match(/^cubic-bezier\(([^)]+)\)$/);
    if (!d) continue;
    const c = d[1].split(',').map(Number);
    if (c.every((x, i) => Math.abs(x - n[i]) <= TOL)) return name;
  }
  return null;
}

function durationFinding(it, t) {
  const [lo, hi] = t.ms;
  if (t.scrollLinked) {
    return it.durationMs > 0 ? ['scroll-linked-duration',
      'scroll-linked move: give an animation range, not a duration'] : null;
  }
  if (it.durationMs >= lo && it.durationMs <= hi) return null;
  return ['duration', `${it.durationMs} ms is outside ${lo} to ${hi} ms`];
}

function easingFinding(it, t, ranges) {
  const tok = easingToken(it.easing, ranges);
  const family = ranges.families[t.ease];
  if (tok && family.includes(tok)) return null;
  return ['easing', `easing ${JSON.stringify(it.easing)} is not one of `
    + family.join(', ')];
}

function otherFindings(it) {
  const out = [];
  if (it.exitMs !== undefined && it.exitMs > 0.8 * it.durationMs) {
    out.push(['exit-longer',
      `exit ${it.exitMs} ms is over 80 per cent of entrance`]);
  }
  if (!it.reduced || String(it.reduced).trim() === '') {
    out.push(['reduced-missing', 'no reduced-motion variant written']);
  }
  return out;
}

export function checkSpec(spec, ranges = loadRanges()) {
  const items = Array.isArray(spec) ? spec : spec.items || [];
  const findings = [];
  items.forEach((it, index) => {
    const t = ranges.techniques[it.technique];
    const found = t
      ? [durationFinding(it, t), easingFinding(it, t, ranges),
        ...otherFindings(it)].filter(Boolean)
      : [['unknown-technique',
        `"${it.technique}" is not in the catalogue`]];
    for (const [rule, message] of found) {
      findings.push({ index, technique: it.technique, rule, message });
    }
  });
  return { checked: items.length, findings, ok: findings.length === 0 };
}

function main(argv) {
  const file = argv[2];
  if (!file) {
    console.error('usage: node check-motion-spec.mjs spec.json');
    return 2;
  }
  const r = checkSpec(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const f of r.findings) {
    console.log(`#${f.index} ${f.technique} [${f.rule}] ${f.message}`);
  }
  console.log(`${r.checked} rows checked, ${r.findings.length} findings`);
  return r.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv));
}
