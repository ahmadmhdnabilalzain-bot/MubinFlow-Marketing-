#!/usr/bin/env node
// Flags conflicting or weak settings in a GA4 + GTM tracking plan.
// usage: node check-tracking-plan.mjs plan.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  crossDomainFlags, filterFlags, identityFlags, keyEventFlags,
  propertyFlags,
} from './tracking-plan-rules.mjs';
import {
  consentFlags, serverFlags, webContainerFlags,
} from './tracking-plan-gtm-rules.mjs';

const ORDER = { error: 0, warn: 1 };

export function checkPlan(plan) {
  const { ga4 = {}, gtm = {}, consent = {} } = plan;
  const flags = [
    ...propertyFlags(ga4), ...identityFlags(ga4), ...keyEventFlags(ga4),
    ...filterFlags(ga4), ...crossDomainFlags(ga4),
    ...webContainerFlags(gtm.web), ...consentFlags(consent, gtm.web),
    ...serverFlags(gtm.server),
  ];
  return flags.sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('usage: check-tracking-plan.mjs plan.json [--json]');
    return 2;
  }
  const flags = checkPlan(JSON.parse(fs.readFileSync(file, 'utf8')));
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

if (process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main(process.argv.slice(2));
}
