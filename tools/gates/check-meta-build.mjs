#!/usr/bin/env node
// Flags conflicting or weak settings in a Meta build read as JSON.
// usage: node check-meta-build.mjs build.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  audienceFlags, creativeFlags, destinationFlags, locationFlags,
  placementFlags, sectorFlags, trackingFlags,
} from './meta-build-rules.mjs';

const ORDER = { error: 0, warn: 1 };

export function checkBuild(b) {
  const flags = [
    ...sectorFlags(b), ...destinationFlags(b), ...budgetFlags(b),
    ...audienceFlags(b), ...locationFlags(b), ...placementFlags(b),
    ...trackingFlags(b), ...creativeFlags(b),
  ];
  return flags.sort((x, y) => ORDER[x.severity] - ORDER[y.severity]);
}

export function budgetFlags(b) {
  const { daily, targetCost, bid } = b.budget || {};
  if (!daily || !targetCost) return [];
  const out = [];
  const weekly = (daily * 7) / targetCost;
  if (bid === 'cost_goal' && daily < 5 * targetCost) {
    out.push({
      setting: 'budget', severity: 'error',
      reason: `A cost goal needs a daily budget of 5 times the goal `
        + `(${5 * targetCost}); this is ${daily}.`,
      fix: `Raise the budget to ${5 * targetCost} or use highest volume.`,
    });
  }
  if (weekly < 50) {
    out.push({
      setting: 'budget', severity: weekly < 25 ? 'error' : 'warn',
      reason: `${daily} a day at a cost of ${targetCost} buys about `
        + `${Math.round(weekly)} results a week; learning needs 50.`,
      fix: `Raise the budget to ${Math.ceil((50 * targetCost) / 7)} a day,`
        + ' merge ad sets, or optimise a more frequent event.',
    });
  }
  return out;
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-meta-build.mjs build.json [--json]');
    return 2;
  }
  const flags = checkBuild(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (argv.includes('--json')) console.log(JSON.stringify(flags, null, 2));
  else if (!flags.length) console.log('PASS: no flags');
  else {
    for (const f of flags) {
      console.log(`${f.severity.toUpperCase()} [${f.setting}] ${f.reason}`);
      console.log(`  fix: ${f.fix}`);
    }
  }
  return flags.some((f) => f.severity === 'error') ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
