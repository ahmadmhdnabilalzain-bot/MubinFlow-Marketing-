#!/usr/bin/env node
// Flags conflicting or weak settings in a CRO tooling plan (JSON).
// usage: node check-cro-tooling.mjs plan.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const f = (severity, setting, reason, fix) =>
  ({ severity, setting, reason, fix });

function clarity(p) {
  const c = p.clarity;
  if (!c) return [];
  const out = [];
  if (c.personalData && c.masking !== 'strict') {
    out.push(f('error', 'masking', 'page holds personal data but '
      + 'masking is not strict', 'set Strict'));
  }
  if (c.masking === 'relaxed' && c.formsRecorded) {
    out.push(f('error', 'masking', 'relaxed masking on pages with '
      + 'forms', 'use balanced or strict'));
  }
  if (c.loadsBeforeConsent) {
    out.push(f('error', 'consent', 'tag fires before the visitor '
      + 'chooses', 'fire after consent'));
  }
  if (c.customIdIsPersonal) {
    out.push(f('error', 'identifier', 'name, phone or email used as '
      + 'custom id', 'use a random id'));
  }
  if (c.projectsPerSite > 1) {
    out.push(f('warn', 'project', 'more than one project per site',
      'merge into one project'));
  }
  if (c.heatmapSessions != null && c.heatmapSessions < 300) {
    out.push(f('warn', 'heatmap', 'under 300 sessions behind a map',
      'wait or widen the date range'));
  }
  if (c.mergedDevices) {
    out.push(f('warn', 'heatmap', 'mobile and desktop averaged',
      'read each device alone'));
  }
  return out;
}

function sampleFlags(t) {
  const out = [];
  if (!t.visitsPerArm || !t.requiredPerArm) {
    out.push(f('error', 'sample size', 'no sample size set before '
      + 'launch', 'compute visits per arm'));
  } else if (t.visitsPerArm < t.requiredPerArm) {
    out.push(f('error', 'sample size', 'planned visits are below the '
      + 'sample needed', 'run longer, test a bigger change or skip'));
  }
  if (t.requiredPerArm && t.weeklyVisitsPerArm
    && t.requiredPerArm / t.weeklyVisitsPerArm > 8) {
    out.push(f('warn', 'run length', 'more than 8 weeks to reach the '
      + 'sample', 'bolder change or before-and-after read'));
  }
  if (t.weeks != null && t.weeks < 1) {
    out.push(f('error', 'run length', 'under one full week',
      'run whole weeks'));
  }
  return out;
}

function tests(p) {
  const t = p.test;
  if (!t) return [];
  const out = sampleFlags(t);
  if (t.stopOnFirstSignificant && !t.sequential) {
    out.push(f('error', 'peeking', 'stop on first significant look '
      + 'without sequential testing', 'fix the horizon or turn on '
      + 'sequential'));
  }
  if (t.cuped && t.newVisitorShare > 0.8) {
    out.push(f('warn', 'cuped', 'little pre-experiment history',
      'switch it off'));
  }
  if (!t.primaryMetric) {
    out.push(f('error', 'metric', 'no primary metric', 'name one'));
  }
  if (!t.guardrails || !t.guardrails.length) {
    out.push(f('warn', 'guardrails', 'no guardrail metric',
      'add speed or refund rate'));
  }
  if (!t.srmCheck) {
    out.push(f('warn', 'split check', 'no sample-ratio check planned',
      'check arm sizes before reading'));
  }
  if (t.coversRamadanOrEidOnly) {
    out.push(f('warn', 'calendar', 'test sits only in a seasonal '
      + 'week', 'run across a normal week too'));
  }
  return out;
}

const ORDER = { error: 0, warn: 1 };

export function checkPlan(p) {
  return [...clarity(p), ...tests(p)]
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: check-cro-tooling.mjs plan.json [--json]');
    process.exit(2);
  }
  const flags = checkPlan(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(flags, null, 2));
  } else if (!flags.length) console.log('PASS: no flags');
  else for (const x of flags) {
    console.log(`${x.severity.toUpperCase()} ${x.setting}: ${x.reason}`
      + ` -> ${x.fix}`);
  }
  process.exit(flags.some((x) => x.severity === 'error') ? 1 : 0);
}
