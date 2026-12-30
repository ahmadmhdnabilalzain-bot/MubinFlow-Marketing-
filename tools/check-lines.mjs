#!/usr/bin/env node
// Fails on any line longer than 80 characters in checked files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAX = 80;
export const ROOTS = ['engines', 'skills', 'evals', 'org', 'tools', 'agents',
  'packages', 'apps', 'scripts', 'docs', 'protocol', 'knowledge-index',
  'tests'];
// The owner's words are kept verbatim: never reflowed, never checked. They
// are the files whose path starts with OWNER_WORDS.
// packages/studio/assets is fetched or made on a machine (git-ignored).
// The website order and the demo screens' record are filed data, kept as
// they were written.
export const OWNER_WORDS = 'docs/history/chat-owner-';
export const SKIP_PATHS = ['packages/studio/assets',
  'tools/fixtures/website-order',
  'docs/briefs/site-v3-client/screens/insurance-brokers/demo'];
// Skills copied from public sources keep their own text; a folder that
// starts with "_" there is ours and is checked.
export const EXTERNAL = 'skills/external';
// Site projects at the root: `site` and every `site-*` folder.
export const SITE_DIR = /^site(-.+)?$/;
const ROOT_EXTS = new Set(['.md', '.json', '.ts']);
const EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.json', '.mjs',
  '.md', '.sql']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'test-results',
  'playwright-report', '.next', '.cache']);
// next-env.d.ts and AGENTS.md are written by `next dev`.
const SKIP_FILES = new Set(['pnpm-lock.yaml', 'package-lock.json',
  'yarn.lock', 'next-env.d.ts',
  'AGENTS.md']);

// Generated font data (three.js typeface files) is one long line.
const DATA_SUFFIX = /\.typeface\.json$/;

export function isChecked(name) {
  const base = path.basename(name);
  return EXTS.has(path.extname(base)) && !SKIP_FILES.has(base)
    && !DATA_SUFFIX.test(base);
}

export function listFiles(dir, skip = () => false) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name) && !e.name.startsWith(".next-")
          && !skip(abs)) {
        out.push(...listFiles(abs, skip));
      }
    } else if (isChecked(e.name)) out.push(abs);
  }
  return out.sort();
}

// The Markdown and JSON files that sit directly in the repository root.
export function rootFiles(root) {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isFile() && isChecked(e.name)
      && ROOT_EXTS.has(path.extname(e.name)))
    .map((e) => path.join(root, e.name)).sort();
}

// The root-level site folders that exist, by name.
export function siteDirs(root) {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && SITE_DIR.test(e.name))
    .map((e) => e.name).sort();
}

// Returns [{ line, length }] for every line over max.
export function findLongLines(text, max, fileName) {
  const exempt = path.basename(fileName) === 'sources.md';
  const hits = [];
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    if (line.length <= max) return;
    if (exempt && /^- url: \S+$/.test(line)) return;
    hits.push({ line: i + 1, length: line.length });
  });
  return hits;
}

function parseRoot(argv) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  if (i < 0) return path.resolve(here, '..');
  if (!argv[i + 1]) throw new Error('--root needs a directory');
  return path.resolve(argv[i + 1]);
}

// The copied skills under skills/external, as absolute directories.
export function copiedSkills(root) {
  const base = path.join(root, EXTERNAL);
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
    .map((e) => path.join(base, e.name));
}

export function main(argv) {
  const root = parseRoot(argv);
  let bad = 0;
  const skipped = new Set([...SKIP_PATHS.map((p) => path.join(root, p)),
    ...copiedSkills(root)]);
  const files = [...rootFiles(root)];
  for (const dir of [...ROOTS, ...siteDirs(root)]) {
    const abs = path.join(root, dir);
    if (fs.existsSync(abs)) {
      files.push(...listFiles(abs, (d) => skipped.has(d)));
    }
  }
  const owner = path.join(root, OWNER_WORDS);
  for (const file of files.filter((f) => !f.startsWith(owner))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const h of findLongLines(text, MAX, file)) {
      const rel = path.relative(root, file).split(path.sep).join('/');
      console.error(`${rel}:${h.line} exceeds ${MAX} characters`);
      bad += 1;
    }
  }
  if (bad === 0) console.log(`line length ok (max ${MAX})`);
  return bad === 0 ? 0 : 1;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
