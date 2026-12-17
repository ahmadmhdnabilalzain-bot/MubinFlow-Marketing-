#!/usr/bin/env node
// Validates a knowledge pack against docs/standards/knowledge-pack.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib/args.mjs';
import { loadPacks } from './lib/config.mjs';
import { validatePack } from './lib/pack.mjs';
import { formatText, toJson } from './lib/report.mjs';
import { UsageError } from './lib/util.mjs';

const USAGE = 'usage: node tools/validate-pack.mjs <skills/pack-id> '
  + '[--root <dir>] [--json]\n'
  + '       node tools/validate-pack.mjs --all [--strict] [--root <dir>]\n'
  + '         [--json]  (--strict: a pack with no folder fails)';

function runOne(opts, packs) {
  const packDir = path.resolve(opts.root, opts.pack);
  const r = validatePack({ root: opts.root, packDir, packs });
  console.log(opts.json ? JSON.stringify(toJson(r), null, 2) : formatText(r));
  return r.result === 'PASS' ? 0 : 1;
}

function runAll(opts, packs) {
  const results = [];
  const absent = [];
  for (const id of Object.keys(packs)) {
    const packDir = path.join(opts.root, 'skills', id);
    if (!fs.existsSync(packDir)) absent.push(id);
    else results.push(validatePack({ root: opts.root, packDir, packs }));
  }
  const failed = results.filter((r) => r.result !== 'PASS').length;
  if (opts.json) {
    const body = { results: results.map(toJson), absent };
    console.log(JSON.stringify(body, null, 2));
  } else {
    for (const r of results) console.log(`== ${r.pack} ==\n${formatText(r)}\n`);
    for (const id of absent) console.log(`ABSENT ${id}`);
    console.log(`ALL: ${results.length} validated, ${absent.length} absent, `
      + `${failed} failed`);
  }
  // LEDGER 3f: with --strict a pack in org/packs.json that has no
  // folder fails the run.
  const lost = opts.strict && absent.length > 0;
  return failed === 0 && !lost ? 0 : 1;
}

export function main(argv) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  try {
    const opts = parseArgs(argv.filter((a) => a !== '--strict'),
      path.resolve(here, '..'));
    opts.strict = argv.includes('--strict');
    const packs = loadPacks(opts.root);
    return opts.all ? runAll(opts, packs) : runOne(opts, packs);
  } catch (err) {
    if (!(err instanceof UsageError)) throw err;
    console.error(`${err.message}\n${USAGE}`);
    return 2;
  }
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
