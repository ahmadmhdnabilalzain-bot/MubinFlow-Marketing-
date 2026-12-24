#!/usr/bin/env node
// The finder and the standard of the clean website pool, held to the cases.
//   check    the finder, the facts and the figures against the cases
//   ranges   print the computed block of standard.md
//   write    put that block into standard.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const START =
  '<!-- computed: node tools/clean-pool-finder.mjs write -->';
export const END = '<!-- end computed -->';
const KINDS = ['loader', 'page', 'scene', 'hover', 'text', 'menu'];
const NAMES = {
  loader: 'Loader', page: 'Page change', scene: 'Scene change',
  hover: 'Hover', text: 'Text in', menu: 'Menu',
};
const base = (root) => path.join(root, 'clean-pool', 'websites');
const read = (root, file) =>
  fs.readFileSync(path.join(base(root), file), 'utf8');

export function load(root = REPO) {
  const dir = path.join(base(root), 'cases');
  const cases = Object.fromEntries(fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md')).sort()
    .map((f) => [f.slice(0, -3), fs.readFileSync(path.join(dir, f), 'utf8')]));
  return {
    cases,
    facts: JSON.parse(read(root, 'facts.json')),
    times: JSON.parse(read(root, 'times.json')),
  };
}

export function section(text, n) {
  const at = text.search(new RegExp(`^## ${n}\\. `, 'm'));
  if (at < 0) return '';
  const rest = text.slice(at).replace(/^.*\n/, '');
  const next = rest.search(/^## /m);
  return next < 0 ? rest : rest.slice(0, next);
}

const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());

export function tableRows(text) {
  return text.split('\n').filter((l) => l.startsWith('|'))
    .map(cells).filter((c) => !/^-+$/.test(c[0].replace(/[ :]/g, '')));
}

/** The first "1.2 s" or "1 to 2 s" of a cell, as [low, high]. */
export function seconds(value) {
  const found = /(\d+(?:\.\d+)?)(?:\s*(?:to|-)\s*(\d+(?:\.\d+)?))?\s*s\b/
    .exec(value);
  if (!found) return null;
  return [Number(found[1]), Number(found[2] ?? found[1])];
}

const speed = (text) => tableRows(section(text, 5)).slice(1);

export function pictures(text) {
  const out = new Set();
  for (const [no] of tableRows(section(text, 3)).slice(1)) {
    for (const m of no.matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)) {
      for (let i = +m[1]; i <= +(m[2] ?? m[1]); i += 1) out.add(i);
    }
  }
  return out;
}

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const round = (n) => String(Math.round(n * 100) / 100);

function spread(found) {
  const low = found.reduce((a, b) => (b.lo < a.lo ? b : a));
  const high = found.reduce((a, b) => (b.hi > a.hi ? b : a));
  const count = new Set(found.map((f) => f.slug)).size;
  const middle = median(found.map((f) => (f.lo + f.hi) / 2));
  return { count, low, high, middle };
}

function timed(data, kind, figure) {
  const found = [];
  for (const [slug, picks] of Object.entries(data.times)) {
    for (const name of picks[kind] ?? []) {
      const row = speed(data.cases[slug] ?? '')
        .find((r) => r[0].startsWith(name));
      const span = row && row.at(-1) === figure ? seconds(row[2]) : null;
      if (span) found.push({ slug, lo: span[0], hi: span[1] });
    }
  }
  return found;
}

function timeLines(data) {
  const third = Math.ceil(Object.keys(data.cases).length / 3);
  const out = ['| What, figure | Cases | Low | Middle | High |',
    '|---|---|---|---|---|'];
  for (const kind of KINDS) {
    for (const figure of ['timed', 'study']) {
      const found = timed(data, kind, figure);
      if (!found.length) continue;
      const { count, low, middle, high } = spread(found);
      const weak = count < third ? '*' : '';
      out.push(`| ${NAMES[kind]}, ${figure}${weak} | ${count} | ${
        round(low.lo)} ${low.slug} | ${round(middle)} | ${
        round(high.hi)} ${high.slug} |`);
    }
  }
  return out;
}

const UNIT = { ms: 0.001, s: 1, MB: 1, px: 1 };

function quoted(data, key, label) {
  const found = [];
  for (const [slug, fact] of Object.entries(data.facts.cases)) {
    const value = fact[key];
    if (!value) continue;
    const unit = /(ms|MB|px|s)$/.exec(value) ?? /(px)/.exec(value);
    const nums = value.match(/\d+(?:\.\d+)?/g).map(Number);
    const scale = UNIT[unit?.[1] ?? 'px'];
    found.push({ slug, lo: nums[0] * scale, hi: nums.at(-1) * scale });
  }
  if (!found.length) return `- ${label}: no case names it.`;
  const { count, low, middle, high } = spread(found);
  return `- ${label}, ${count} cases: ${round(low.lo)} (${low.slug}), ${
    round(middle)}, ${round(high.hi)} (${high.slug}).`;
}

/** Type sizes are stated at several widths; all are scaled to 1920. */
function typed(data, pick, key, label) {
  const cases = Object.fromEntries(Object.entries(data.facts.cases)
    .filter(([, f]) => pick(f)).map(([slug, f]) => [slug, {
      [key]: f[key].replace(/\d+(\.\d+)?/g,
        (n) => String(Math.round(n * 1920 / (f.at ?? 1920)))),
    }]));
  return quoted({ facts: { cases } }, key, label);
}

function countLines(data) {
  const all = Object.values(data.facts.cases);
  const n = (test) => all.filter(test).length;
  const made = (c) => n((f) => f.made.includes(c));
  return [
    `- ${all.length} cases. Product or subject on the first screen: ${
      n((f) => f.product)}.`,
    `- Ground: dark ${n((f) => f.theme === 'd')}, light ${
      n((f) => f.theme === 'l')}, both ${n((f) => f.theme === 'm')}.`,
    `- Live 3D ${made('3')}, prepared film ${made('f')}, photographs ${
      made('p')} (a case may hold several).`,
    `- Phone: one column ${n((f) => f.phone === 'col')}, scene recomposed ${
      n((f) => f.phone === 'tall')}, not seen ${
      n((f) => f.phone === 'unseen')}.`,
    `- One idea to a screen, said outright: ${n((f) => f.one)} (the rest
      do not say).`.replace(/\s+/g, ' '),
    quoted(data, 'load', 'Desktop load, MB'),
    quoted(data, 'first', 'First picture, seconds'),
    typed(data, (f) => f.head && f.cap, 'head',
      'Largest capitals named, height at 1920 wide, px'),
    typed(data, (f) => f.head && !f.cap, 'head',
      'Largest type size named, at 1920 wide, px'),
    typed(data, (f) => f.body, 'body',
      'Body or small text named, at 1920 wide, px'),
    `- In no case's sections 4 to 8: ${data.facts.absent.join(', ')}.`,
  ];
}

/** Wraps a list line at 80; table rows stay whole. */
export function wrap(line) {
  const out = [''];
  for (const word of line.split(' ')) {
    const last = out.at(-1);
    if (last && last.length + word.length + 1 > 80) out.push(`  ${word}`);
    else out[out.length - 1] = last ? `${last} ${word}` : word;
  }
  return out.join('\n');
}

export function computed(data) {
  const lines = countLines(data).map(wrap);
  return [...timeLines(data), '', ...lines].join('\n');
}

function factProblems(data) {
  const out = [];
  for (const [slug, text] of Object.entries(data.cases)) {
    const fact = data.facts.cases[slug];
    if (!fact) { out.push(`${slug}: not in facts.json`); continue; }
    for (const key of ['load', 'first', 'head', 'body', 'one']) {
      if (fact[key] && !text.replace(/\s+/g, ' ').includes(fact[key])) {
        out.push(`${slug}: "${fact[key]}" is not in the case`);
      }
    }
    for (const name of Object.values(data.times[slug] ?? {}).flat()) {
      const hits = speed(text).filter((r) => r[0].startsWith(name)).length;
      if (hits !== 1) out.push(`${slug}: speed row "${name}" found ${hits}`);
    }
    const body = [4, 5, 6, 7, 8].map((i) => section(text, i)).join(' ');
    for (const word of data.facts.absent) {
      if (body.toLowerCase().includes(word)) out.push(`${slug}: has ${word}`);
    }
  }
  return out;
}

function moveProblems(data, [effect, slug, time, nums]) {
  const text = data.cases[slug];
  if (!text) return [`finder: no case "${slug}" (${effect})`];
  const out = [];
  if (time !== 'not timed'
      && !speed(text).some((r) => r[2].includes(time))) {
    out.push(`finder: ${slug} has no time "${time}" (${effect})`);
  }
  const have = pictures(text);
  for (const n of nums.match(/\d+/g) ?? []) {
    if (!have.has(+n)) out.push(`finder: ${slug} has no picture ${n}`);
  }
  return out;
}

export function finderProblems(data, finder) {
  const out = [];
  const seen = {};
  const first = new Set();
  let moves = false;
  for (const row of tableRows(finder)) {
    if (['Business', 'Need', 'Effect'].includes(row[0])) {
      moves = row[0] === 'Effect';
      continue;
    }
    const slugs = moves ? [row[1]] : row[1].split(',').map((s) => s.trim());
    if (moves) out.push(...moveProblems(data, row));
    else {
      for (const s of slugs.filter((x) => !data.cases[x])) {
        out.push(`finder: no case "${s}" (${row[0]})`);
      }
    }
    if (row[0]) first.add(slugs[0]);
    for (const s of slugs) seen[s] = (seen[s] ?? 0) + 1;
  }
  for (const slug of Object.keys(data.cases)) {
    if ((seen[slug] ?? 0) < 2) out.push(`finder: ${slug} stands under twice`);
    if (!first.has(slug)) out.push(`finder: ${slug} is never a first choice`);
  }
  return out;
}

/** Every "case (pictures)" of the master lines must exist. */
export function masterProblems(data, standard) {
  const out = [];
  const list = standard.split('## What makes')[1] ?? '';
  for (const m of list.matchAll(/([a-z0-9-]+)\s+\(([\d,\s-]+)\)/g)) {
    const [, slug, nums] = m;
    const text = data.cases[slug];
    if (!text) { out.push(`standard: no case "${slug}"`); continue; }
    const have = pictures(text);
    for (const n of nums.match(/\d+/g).filter((x) => !have.has(+x))) {
      out.push(`standard: ${slug} has no picture ${n}`);
    }
  }
  return out;
}

export function problems(root = REPO) {
  const data = load(root);
  const finder = read(root, 'finder.md');
  const standard = read(root, 'standard.md');
  const out = [...factProblems(data), ...finderProblems(data, finder),
    ...masterProblems(data, standard)];
  const block = standard.split(START)[1]?.split(END)[0]?.trim();
  if (block !== computed(data)) {
    out.push('standard.md: the computed block is not what the cases give');
  }
  if (finder.trimEnd().split('\n').length > 150) out.push('finder.md: long');
  if (standard.trimEnd().split('\n').length > 100) {
    out.push('standard.md: long');
  }
  return out;
}

export function write(root = REPO) {
  const file = path.join(base(root), 'standard.md');
  const [head, tail] = fs.readFileSync(file, 'utf8').split(START);
  const after = tail.split(END)[1];
  fs.writeFileSync(file,
    `${head}${START}\n${computed(load(root))}\n${END}${after}`);
}

function main([command]) {
  if (command === 'ranges') console.log(computed(load()));
  else if (command === 'write') write();
  else if (command === 'check') {
    const found = problems();
    console.log(found.length ? found.join('\n') : 'clean pool finder ok');
    process.exitCode = found.length ? 1 : 0;
  } else {
    console.error('use: check | ranges | write');
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2));
}
