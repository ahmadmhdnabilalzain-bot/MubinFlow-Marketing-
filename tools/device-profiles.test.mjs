// LEDGER 4sj: real device profiles and the real-phone gap in reports.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  gapLine, load, profileProblems, reportHeader, reportProblems,
} from './lib/device-profiles.mjs';

const require = createRequire(import.meta.url);
const { devices } = require('playwright');

test('4sj: the profiles are real WebKit and mobile Chromium', () => {
  assert.deepEqual(profileProblems(load(), devices), []);
});

test('planted 4sj: an unknown or desktop device is refused', () => {
  const cfg = load();
  const bad = { ...cfg, profiles: [{ id: 'x', engine: 'webkit',
    device: 'No Phone' }, { id: 'y', engine: 'chromium',
    device: 'Desktop Chrome' }] };
  const out = profileProblems(bad, devices).join();
  assert.match(out, /no such device/);
  assert.match(out, /not mobile/);
});

test('planted 4sj: a list with no WebKit profile fails', () => {
  const cfg = load();
  const one = { ...cfg, profiles: cfg.profiles
    .filter((p) => p.engine === 'chromium') };
  assert.match(profileProblems(one, devices).join(), /no webkit/);
});

test('4sj: a report header carries the real-phone gap', () => {
  const head = reportHeader('W-Z journeys').join('\n');
  assert.deepEqual(reportProblems(head), []);
  assert.match(head, /no physical phone was used/);
});

test('planted 4sj: a report without the gap line fails', () => {
  assert.match(reportProblems('# W-Z journeys\nall green\n').join(),
    /real-phone gap/);
});

test('4sj: the gap line says what is unverified', () => {
  assert.match(gapLine(), /touch, GPU/);
});

test('4sj: the journeys report is opened with the gap line', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('./journeys-run.mjs',
    import.meta.url), 'utf8');
  assert.match(src, /\$\{gapLine\(\)\}/);
});
