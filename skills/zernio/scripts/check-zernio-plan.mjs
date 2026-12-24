#!/usr/bin/env node
// Flags conflicting or weak settings in a Zernio posting plan (JSON).
// usage: node check-zernio-plan.mjs plan.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  captionFlags, keyFlags, mediaFlags, timeFlags,
} from './zernio-rules.mjs';
import {
  capFlags, costFlags, fieldFlags, scopeFlags,
} from './zernio-rules-2.mjs';

const ORDER = { error: 0, warn: 1 };

export function checkPlan(plan, { now } = {}) {
  const flags = [
    ...scopeFlags(plan),
    ...timeFlags(plan, now ? Date.parse(now) : undefined),
    ...captionFlags(plan),
    ...keyFlags(plan), ...mediaFlags(plan), ...capFlags(plan),
    ...fieldFlags(plan), ...costFlags(plan),
  ];
  return flags.sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-zernio-plan.mjs plan.json [--json]');
    return 2;
  }
  const flags = checkPlan(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (argv.includes('--json')) console.log(JSON.stringify(flags, null, 2));
  else if (flags.length === 0) console.log('OK: no flags');
  else {
    for (const f of flags) {
      console.log(`${f.severity.toUpperCase()} ${f.setting}: ${f.reason}`
        + ` Fix: ${f.fix}`);
    }
  }
  return flags.some((f) => f.severity === 'error') ? 1 : 0;
}

if (process.argv[1]
  && process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
