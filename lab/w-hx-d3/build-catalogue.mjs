#!/usr/bin/env node
// raw/*.json (harvest) -> org/horizonx-catalogue/d3.json (one row per URL)
//   node lab/w-hx-d3/build-catalogue.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAMILY_GAP, TECHNIQUE } from './ours-map.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const MOVED = 0.05;

/** A long string as lines of at most 66 characters (JSON lines <= 80). */
export function wrap(s, n = 66) {
  const out = [];
  let line = '';
  for (const w of String(s || '').split(/\s+/).filter(Boolean)) {
    if (line && line.length + 1 + w.length > n) { out.push(line); line = ''; }
    line = line ? `${line} ${w}` : w;
    while (line.length > n) { out.push(line.slice(0, n)); line = line.slice(n); }
  }
  if (line) out.push(line);
  return out;
}

const pct = (v) => (v === undefined ? 'not measured'
  : v > MOVED ? `changes ${v}% of the stage` : 'no change');

export function behaviour(p = {}) {
  if (!p.stage) return { stage: 'none (no live stage)' };
  return { stage: `${p.stage} ${p.size?.join('x')}`, onLoad: pct(p.onLoad),
    hover: pct(p.hover), click: pct(p.click), drag: pct(p.drag),
    scroll: pct(p.scroll) };
}

/** `head` plus as many options as fit in 72 characters, then the count. */
export function fit(head, opts, max = 72) {
  let s = head;
  let n = 0;
  for (const o of opts) {
    const next = `${s}${n ? ' | ' : ' '}${o}`;
    if (next.length + 12 > max && n < opts.length) break;
    s = next; n++;
  }
  return n < opts.length ? `${s} (+${opts.length - n} more)` : s;
}

const clip = (s, max = 72) => (s.length > max ? `${s.slice(0, max - 3)}...`
  : s);

export function controls(d) {
  const r = d.ranges.map((c) => clip(`${c.group || '-'}: ${c.label} `
    + `${c.min}..${c.max} step ${c.step} = ${c.value}`));
  const s = d.selects.filter((c) => !/^Switch /.test(c.label))
    .map((c) => fit(`select ${clip(c.label, 30)}:`, c.options));
  const g = Object.entries(d.radios).map(([k, v]) => fit(
    `choice ${k.replace(/^editor-/, '')}:`, v));
  const o = d.others.map((c) => clip(`${c.type} ${c.label}`.trim()));
  return { count: r.length + s.length + g.length + o.length,
    ranges: r, selects: s, choices: g, other: o };
}

const LICENCE = /licen[cs]e|free|attribution|permission|cc0|member|pro\b/i;
export function tierOf(row) {
  const shown = (row.exp?.shown || []).join(' ');
  if (/members only/i.test(shown)) return 'paid (export is members only)';
  if (row.exp?.export === 'download') return 'free (export downloads)';
  if (row.exp?.export === 'shows') return 'free to view; export dialog open';
  if (row.data?.tierSnippets?.some((t) => /free to use/i.test(t))) {
    return 'free';
  }
  return 'not shown';
}

export function oursFor(family, name) {
  const files = new Set();
  const hay = `${name}`.toLowerCase();
  for (const [re, fs_] of TECHNIQUE[family] || []) {
    if (re.test(hay)) fs_.forEach((f) => files.add(f));
  }
  const g = FAMILY_GAP[family];
  return { ours: [...files].sort(),
    gap: { reason: wrap(g.reason), unit: g.unit } };
}

function captureOf(row) {
  if (row.status !== 200) {
    return { notSeen: `HTTP ${row.status} ${row.why || ''}`.trim() };
  }
  const dir = `lab/w-hx-d3/shots/${row.family}/${row.slug}`;
  const files = ['desktop.png', 'phone.png', 'motion.webm']
    .filter((f) => fs.existsSync(path.join(ROOT, dir, f)));
  return { dir, files };
}

export function rowOf(raw) {
  const fam = raw.family === 'tools' || raw.family === 'svg-to-3d'
    ? 'tool-editor' : raw.family.replace(/s$/, '');
  const d = raw.data;
  const base = { url: raw.url, family: fam, capture: captureOf(raw) };
  if (!d) return { ...base, name: raw.slug, ...oursFor(fam, raw.slug),
    status: `not seen: HTTP ${raw.status}` };
  const name = d.h1[0] || raw.slug;
  const { ours, gap } = oursFor(fam, `${raw.slug} ${name}`);
  const row = { ...base, name, what: wrap(d.description || d.intro),
    behaviour: behaviour(raw.probe), controls: controls(d),
    exports: { buttons: d.exportButtons, stacks: d.stacks,
      kind: raw.exp?.export || 'none', dialog: wrap((raw.exp?.shown || [])
        .join(' | '), 60) },
    licence: wrap(d.tierSnippets.filter((t) => LICENCE.test(t)).join(' | '),
      60),
    tier: tierOf(raw), status: 'seen', ours };
  if (ours.length === 0 || gap) row.gap = gap;
  return row;
}

function main() {
  const dir = path.join(HERE, 'raw');
  const rows = fs.readdirSync(dir).sort()
    .map((f) => rowOf(JSON.parse(fs.readFileSync(path.join(dir, f)))));
  const out = path.join(ROOT, 'org/horizonx-catalogue/d3.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(rows, null, 1)}\n`);
  console.log(`wrote ${rows.length} rows to ${path.relative(ROOT, out)}`);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
