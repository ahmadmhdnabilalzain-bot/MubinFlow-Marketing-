#!/usr/bin/env node
// A file under docs/, lab/ or jobs/ must be named by a program, a test, a
// data file or a kept paper: its path, its name or its folder. The ones
// kept without a namer are listed in org/unused-files-allow.json.
// `--write` renews that list; review its diff before committing it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const ALLOW = 'org/unused-files-allow.json';
const AREA = /^(docs|lab|jobs|internal)\//;
// kept by what they are: the owner's words, guides and live briefs
const KEPT = ['docs/benchmarks/', 'docs/standards/', 'docs/history/',
  'docs/owner/', 'docs/owner-orders.md', 'docs/handover/',
  'docs/briefs/w-review.md', 'docs/link/', 'docs/api/', 'docs/deploy/',
  'docs/ledger/', 'docs/plan/phases.md', 'docs/briefs/day-30/',
  'docs/briefs/next-lead/'];
// papers that keep what they name; other documents keep nothing
const PAPERS = new RegExp([
  '^(LEDGER|HANDOVER|CLAUDE|README)\\.md$',
  '^(skills|agents|org|\\.claude|packages|apps|tools|engines)/',
  '^docs/(benchmarks|standards|history|owner|handover)/',
].join('|'));
// lists of files, not users of them
const NOT_READERS = new Set([ALLOW, 'org/clean-up-same.json',
  'org/gone-by-owner.json', 'org/knowledge-pool.json',
  'tools/large-files-allow.json', 'docs/rules-register/lines.json']);
const TEXT = new RegExp('\\.(mjs|js|cjs|tsx?|jsx|jsonl?|md|ya?ml|py|sh'
  + '|toml|html|css|txt)$');
const CODE = /\.(mjs|js|cjs|tsx?|py|sh|ya?ml)$|^LEDGER\.md$/;
const TOKEN = /[\w.@-]+(?:\/[\w.@-]+)*/g;

const isReader = (f) => !NOT_READERS.has(f) && TEXT.test(f)
  && (!/\.(md|txt)$/.test(f) || PAPERS.test(f));

const add = (map, key, value) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
};

/** A list file whose long paths stand in pieces, joined. */
export const listed = (text) => JSON.parse(text)
  .map((f) => [f].flat().join(''));

/** Every way an area file may be named. */
function namesOf(area) {
  const names = new Map();
  const dirs = new Map();
  for (const f of area) {
    const parts = f.split('/');
    for (const n of [f, `${parts.at(-2)}/${parts.at(-1)}`, parts.at(-1)]) {
      add(names, n, f);
    }
    for (let i = 2; i < parts.length; i += 1) {
      const d = parts.slice(0, i).join('/');
      if (parts[0] !== 'docs' || i > 2) add(dirs, d, f);
    }
    if (/^(lab|jobs)$/.test(parts[0]) && parts.length > 2
        && parts[1].includes('-')) add(dirs, `=${parts[1]}`, f);
  }
  // a name many files share names none of them
  for (const [n, v] of names) {
    if (!n.includes('/') && v.size > 3) names.delete(n);
  }
  return { names, dirs };
}

function namedBy(text, code, { names, dirs }) {
  const out = [];
  for (const raw of new Set(text.match(TOKEN) ?? [])) {
    const t = raw.replace(/^(\.{0,2}\/)+|\.+$/g, '');
    out.push(...names.get(t) ?? [], ...dirs.get(t) ?? []);
    if (code) out.push(...dirs.get(`=${t}`) ?? []);
  }
  return out;
}

/** The area files that nothing names, from a list of tracked files. */
export function unnamed(files, read) {
  const area = new Set(files.filter((f) => AREA.test(f)
    && !KEPT.some((k) => f.startsWith(k))));
  const index = namesOf(area);
  const queue = files.filter((f) => !area.has(f) && isReader(f));
  const kept = new Set();
  for (let i = 0; i < queue.length; i += 1) {
    const reader = queue[i];
    for (const hit of namedBy(read(reader), CODE.test(reader), index)) {
      if (kept.has(hit)) continue;
      kept.add(hit);
      if (isReader(hit)) queue.push(hit);
    }
  }
  return [...area].filter((f) => !kept.has(f)).sort();
}

// after each separator, so a long path breaks between its words
const BREAK = /(?<=[/._-])/;
const lines = (path) => path.split(BREAK).reduce((out, word) => {
  if (out.at(-1).length + word.length > 70) out.push(word);
  else out[out.length - 1] += word;
  return out;
}, ['']).map((x) => `  ${JSON.stringify(x)}`).join(',\n');

/** One path a line; a long one as pieces, so no line passes 80. */
export const inPieces = (paths) => `[\n${paths.map((p) => (p.length <= 72
  ? ` ${JSON.stringify(p)}` : ` [\n${lines(p)}\n ]`)).join(',\n')}\n]\n`;

export const tracked = (root) => execFileSync('git', ['ls-files', '-z'],
  { cwd: root, encoding: 'utf8', maxBuffer: 1e9 }).split('\0')
  .filter(Boolean);

export const reader = (root) => (f) => {
  try {
    return fs.readFileSync(path.join(root, f), 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return '';
    throw e;
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = unnamed(tracked(ROOT), reader(ROOT));
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(ROOT, ALLOW), inPieces(found));
  }
  console.log(`${found.length} files that nothing names`);
}
