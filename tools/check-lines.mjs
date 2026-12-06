#!/usr/bin/env node
// Fails on any line longer than 80 characters in checked files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAX = 80;
export const ROOTS = ['skills', 'evals', 'org', 'tools', 'agents',
  'packages', 'scripts'];
const EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.json', '.mjs',
  '.md', '.sql']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'test-results',
  'playwright-report']);
const SKIP_FILES = new Set(['pnpm-lock.yaml', 'package-lock.json',
  'yarn.lock']);

export function isChecked(name) {
  const base = path.basename(name);
  return EXTS.has(path.extname(base)) && !SKIP_FILES.has(base);
}

export function listFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) out.push(...listFiles(abs));
    } else if (isChecked(e.name)) out.push(abs);
  }
  return out.sort();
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

export function main(argv) {
  const root = parseRoot(argv);
  let bad = 0;
  for (const dir of ROOTS) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const file of listFiles(abs)) {
      const text = fs.readFileSync(file, 'utf8');
      for (const h of findLongLines(text, MAX, file)) {
        const rel = path.relative(root, file).split(path.sep).join('/');
        console.error(`${rel}:${h.line} exceeds ${MAX} characters`);
        bad += 1;
      }
    }
  }
  if (bad === 0) console.log(`line length ok (max ${MAX})`);
  return bad === 0 ? 0 : 1;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
