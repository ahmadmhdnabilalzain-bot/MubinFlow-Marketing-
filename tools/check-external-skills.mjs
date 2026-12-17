#!/usr/bin/env node
// Checks skills/external/ against org/external-skills.json: every file
// listed with its hash and nothing else there, a licence and provenance
// for each copy, and no line from the deny list (org/external-deny.json).
// `--rehash <name>` rewrites the hashes of one skill from the disk after
// a deliberate change; read the diff of the data before committing it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DENY_FILE, EXT_DIR, filesUnder, problems, rehash,
} from './lib/external-skills.mjs';

const HELP = `Usage: node tools/check-external-skills.mjs [--root DIR]
       node tools/check-external-skills.mjs --rehash NAME [--root DIR]`;

const agentIds = (root) => JSON.parse(fs.readFileSync(
  path.join(root, 'org/org.json'), 'utf8')).agents.map((a) => a.id);

// LEDGER 4gw: no pack line depends on a skill or plugin of a session.
// The rule and its allowed files are data in org/external-deny.json.
export function sessionSkillHits(root) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, DENY_FILE),
    'utf8')).sessionSkills;
  if (!cfg) return [];
  const re = new RegExp(cfg.re.join('|'), cfg.flags ?? '');
  const allowed = new Set(cfg.allow.map((a) => a.file));
  const dir = path.join(root, 'skills');
  const hits = [];
  for (const rel of filesUnder(dir)) {
    const file = `skills/${rel}`;
    if (!rel.endsWith('.md') || allowed.has(file)
      || file.startsWith(`${EXT_DIR}/`)) continue;
    fs.readFileSync(path.join(root, file), 'utf8').split('\n')
      .forEach((l, i) => {
        if (re.test(l)) hits.push(`${file}:${i + 1}: ${cfg.why}`);
      });
  }
  return hits;
}

export function main(argv) {
  if (argv.includes('--help')) {
    console.log(HELP);
    return 0;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  const root = i >= 0 ? path.resolve(argv[i + 1]) : path.resolve(here, '..');
  const r = argv.indexOf('--rehash');
  if (r >= 0) {
    try {
      console.log(`${rehash(root, argv[r + 1])} files hashed`);
      return 0;
    } catch (err) {
      console.error(err.message);
      return 2;
    }
  }
  const found = [...problems(root, agentIds(root)),
    ...sessionSkillHits(root)];
  found.forEach((p) => console.error(p));
  console.log(found.length ? `${found.length} problems`
    : 'external skills ok');
  return found.length ? 1 : 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
