#!/usr/bin/env node
// Lists every skipped journey test with its reason, from the run's JSON
// report. A skip that gives no reason fails, and so does a missing report.
//   node tools/journeys-skips.mjs <report.json>
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// the two forms a journey gives its reason in, in the test's own name
const REASON = /(PARKED \([^)]*\): [^>]+|skipped unless [^)>]+)/;
const SKIPPED = new Set(['skipped', 'pending', 'todo', 'disabled']);

/** [{ file, name, reason }] for every test that did not run. */
export function skips(report) {
  return (report.testResults ?? []).flatMap((f) =>
    (f.assertionResults ?? []).filter((t) => SKIPPED.has(t.status))
      .map((t) => ({ file: f.name.replace(/^.*\/(tests\/)/, '$1'),
        name: t.fullName,
        reason: REASON.exec(t.fullName)?.[1].trim() ?? null })));
}

export function lines(found) {
  if (!found.length) return ['no journey test was skipped'];
  return [`${found.length} journey test(s) skipped:`, ...found.map((s) =>
    `  ${s.file}: ${s.name}\n    reason: ${s.reason ?? 'NONE GIVEN'}`)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = skips(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  console.log(lines(found).join('\n'));
  process.exitCode = found.some((s) => !s.reason) ? 1 : 0;
}
