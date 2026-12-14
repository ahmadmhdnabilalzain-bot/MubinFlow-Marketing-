// Loads one pack from disk into a plain context object.
import fs from 'node:fs';
import path from 'node:path';
import { splitLines } from './util.mjs';
import { starterDirs, inStarter } from './starters.mjs';

function walk(dir, base) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    const abs = path.join(dir, e.name);
    out.push({ rel, abs, isDir: e.isDirectory() });
    if (e.isDirectory()) out.push(...walk(abs, rel));
  }
  return out.sort((a, b) => (a.rel < b.rel ? -1 : 1));
}

function loadMd(entries) {
  return entries
    .filter((e) => !e.isDir && e.rel.endsWith('.md'))
    .map((e) => ({
      ...e,
      lines: splitLines(fs.readFileSync(e.abs, 'utf8')),
    }));
}

function loadEvals(evalsDir) {
  if (!fs.existsSync(evalsDir)) return { exists: false, files: [] };
  return { exists: true, files: loadMd(walk(evalsDir, '')) };
}

export function loadContext({ root, packDir, id, cfg, packs }) {
  const all = walk(packDir, '');
  const starters = starterDirs(all);
  const entries = all.filter((e) => !inStarter(e.rel, starters));
  const evalsDir = path.join(root, 'evals', id);
  const toShown = (abs) =>
    path.relative(root, abs).split(path.sep).join('/');
  return {
    root,
    id,
    dir: packDir,
    cfg,
    packs,
    entries,
    starters,
    md: loadMd(entries),
    evalsDir,
    evals: loadEvals(evalsDir),
    show: (rel) => toShown(path.join(packDir, rel)),
    showEval: (rel) => toShown(path.join(evalsDir, rel)),
  };
}

export function hasEntry(ctx, rel) {
  return ctx.entries.some((e) => e.rel === rel);
}

export function hasDir(ctx, rel) {
  return ctx.entries.some((e) => e.rel === rel && e.isDir);
}

// .md files directly inside a top-level directory of the pack.
export function countMd(ctx, dir) {
  return ctx.md.filter((f) => {
    const parts = f.rel.split('/');
    return parts.length === 2 && parts[0] === dir;
  }).length;
}
