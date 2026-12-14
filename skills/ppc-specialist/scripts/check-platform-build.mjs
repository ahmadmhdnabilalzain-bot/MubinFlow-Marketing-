#!/usr/bin/env node
// Flags conflicting or weak settings in a TikTok, Snapchat or Google
// Ads build read as JSON. usage: node check-platform-build.mjs build.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sectorFlags } from './platform-flag.mjs';
import {
  tiktokBudget, tiktokCreative, tiktokLead, tiktokSetup, tiktokTracking,
} from './tiktok-rules.mjs';
import {
  snapBudget, snapCreative, snapGoal, snapTracking,
} from './snapchat-rules.mjs';
import {
  googleBid, googleBudget, googleConversions, googlePmax, googleRegulated,
  googleSearch,
} from './google-rules.mjs';

const ORDER = { error: 0, warn: 1 };
const RULES = {
  tiktok: [tiktokBudget, tiktokTracking, tiktokSetup, tiktokCreative,
    tiktokLead],
  snapchat: [snapBudget, snapGoal, snapTracking, snapCreative],
  google: [googleBid, googleBudget, googleConversions, googleSearch,
    googlePmax, googleRegulated],
};

export function checkPlatform(b) {
  const rules = RULES[b.platform];
  if (!rules) {
    return [{ setting: 'platform', severity: 'error',
      reason: 'platform must be tiktok, snapchat or google.',
      fix: 'Set platform.' }];
  }
  const flags = [...sectorFlags(b), ...rules.flatMap((r) => r(b))];
  return flags.sort((x, y) => ORDER[x.severity] - ORDER[y.severity]);
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-platform-build.mjs build.json [--json]');
    return 2;
  }
  const flags = checkPlatform(JSON.parse(fs.readFileSync(file, 'utf8')));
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
