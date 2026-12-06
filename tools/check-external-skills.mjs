#!/usr/bin/env node
// Checks skills/external/ against org/external-skills.json: every file
// listed with its hash and nothing else there, a licence and provenance
// for each copy, and no line from the deny list (org/external-deny.json).
// `--rehash <name>` rewrites the hashes of one skill from the disk after
// a deliberate change; read the diff of the data before committing it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { problems, rehash } from './lib/external-skills.mjs';

const HELP = `Usage: node tools/check-external-skills.mjs [--root DIR]
       node tools/check-external-skills.mjs --rehash NAME [--root DIR]`;

const agentIds = (root) => JSON.parse(fs.readFileSync(
  path.join(root, 'org/org.json'), 'utf8')).agents.map((a) => a.id);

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
  const found = problems(root, agentIds(root));
  found.forEach((p) => console.error(p));
  console.log(found.length ? `${found.length} problems`
    : 'external skills ok');
  return found.length ? 1 : 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
