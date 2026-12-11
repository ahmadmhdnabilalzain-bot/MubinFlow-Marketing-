#!/usr/bin/env node
// Reads a lessons JSON file (an array of lessons, or {items: [...]})
// and writes pack-change candidates: agency scope, approved, with a
// repeat or at least three hits, each with the target pack. Client
// scope and client ids are dropped. The lead turns candidates into
// briefs; a pack changes only through the pack checks and review.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HELP = `Usage: node tools/lessons-export.mjs LESSONS.json [--out FILE]

Writes pack-change candidates as JSON. Default output is outside the
repository (the temporary directory); an --out inside it is refused.`;

export function candidates(lessons) {
  const list = Array.isArray(lessons) ? lessons : (lessons?.items ?? []);
  const out = [];
  for (const l of list) {
    if (l?.scope !== 'agency' || l.status !== 'approved') continue;
    if (!(l.repeats >= 1 || l.hits >= 3)) continue;
    for (const role of l.roles ?? []) {
      out.push({
        pack: `skills/${role}/`, rule: l.rule, ground: l.ground,
        trigger: l.trigger, artifacts: l.artifacts ?? [],
        hits: l.hits, repeats: l.repeats,
      });
    }
  }
  return out.sort((a, b) => a.pack.localeCompare(b.pack)
    || b.repeats - a.repeats || a.rule.localeCompare(b.rule));
}

export function insideRepo(file, root) {
  const rel = path.relative(root, path.resolve(file));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function main(argv) {
  if (argv.includes('--help') || argv.length === 0) {
    console.log(HELP);
    return argv.length === 0 ? 1 : 0;
  }
  const i = argv.indexOf('--out');
  const input = argv.find((a, k) => !a.startsWith('--') && k !== i + 1);
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
    '..');
  const out = i >= 0 ? argv[i + 1] : path.join(os.tmpdir(),
    'lesson-candidates.json');
  if (!input || !out) { console.error(HELP); return 1; }
  if (insideRepo(out, root)) {
    console.error('refused: the output must lie outside the repository');
    return 1;
  }
  const cands = candidates(JSON.parse(fs.readFileSync(input, 'utf8')));
  fs.writeFileSync(out, JSON.stringify({ candidates: cands }, null, 2)
    + '\n');
  console.log(`${cands.length} candidate(s) written to ${out}`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
