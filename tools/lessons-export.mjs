#!/usr/bin/env node
// Reads a lessons JSON file (an array of lessons, or {items: [...]})
// and writes pack-change candidates: agency scope, approved, with a
// repeat or at least three hits, shown to two or more distinct
// clients, each with the target pack and marked as a rule to be
// rewritten by the lead. Client scope, client ids and evidence are
// dropped. Result traits held by three clients of one sector and channel
// are listed apart (lib/result-trait-export.mjs). The lead turns
// candidates into briefs; a pack changes only through the pack checks
// and review.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { traitCandidates } from './lib/result-trait-export.mjs';

const HELP = `Usage: node tools/lessons-export.mjs LESSONS.json [--out FILE]

Writes pack-change candidates as JSON. Default output is outside the
repository (the temporary directory); an --out inside it is refused.`;

const MIN_CLIENTS = 2;

export function candidates(lessons) {
  const list = Array.isArray(lessons) ? lessons : (lessons?.items ?? []);
  const out = [];
  for (const l of list) {
    if (l?.scope !== 'agency' || l.status !== 'approved') continue;
    if (!(l.repeats >= 1 || l.hits >= 3)) continue;
    // It must hold across two or more distinct clients.
    if (!(l.reach >= MIN_CLIENTS)) continue;
    for (const role of l.roles ?? []) {
      out.push({
        pack: `skills/${role}/`, rule: l.rule,
        note: 'to be rewritten by the lead', ground: l.ground,
        trigger: l.trigger, artifacts: l.artifacts ?? [],
        hits: l.hits, repeats: l.repeats, held: l.held ?? 0,
        clients: l.reach,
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
  const input = argv.find((a, k) => !a.startsWith('--')
    && (i < 0 || k !== i + 1));
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
    '..');
  const out = i >= 0 ? argv[i + 1] : path.join(os.tmpdir(),
    'lesson-candidates.json');
  if (!input || !out) { console.error(HELP); return 1; }
  if (insideRepo(out, root)) {
    console.error('refused: the output must lie outside the repository');
    return 1;
  }
  const all = JSON.parse(fs.readFileSync(input, 'utf8'));
  const cands = candidates(all);
  const list = Array.isArray(all) ? all : (all?.items ?? []);
  const traits = traitCandidates(list);
  fs.writeFileSync(out, JSON.stringify({ candidates: cands,
    traitCandidates: traits }, null, 2) + '\n');
  console.log(`${cands.length} candidate(s) and ${traits.length} trait `
    + `candidate(s) written to ${out}`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
