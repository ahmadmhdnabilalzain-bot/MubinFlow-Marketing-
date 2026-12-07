import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { count, line } from './skip-line.mjs';

const report = (statuses) => ({ testResults: [{ assertionResults:
  statuses.map((status) => ({ status })) }] });

function rootWith(reports) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skips-'));
  fs.mkdirSync(path.join(root, '.check'));
  for (const [n, r] of Object.entries(reports)) {
    fs.writeFileSync(path.join(root, '.check', `${n}.json`),
      JSON.stringify(r));
  }
  return root;
}

test('counts the tests that ran and the ones skipped', () => {
  assert.deepEqual(count(report(['passed', 'skipped', 'pending', 'passed'])),
    { ran: 2, skipped: 2 });
});

test('says none skipped when none were', () => {
  const root = rootWith({ studio: report(['passed']),
    'media-studio': report(['passed', 'passed']) });
  assert.equal(line(root), 'rendered tests: 3 ran, none skipped');
});

test('says loudly how many were skipped and what to do', () => {
  const root = rootWith({ studio: report(['skipped', 'skipped']),
    'media-studio': report(['passed', 'skipped']) });
  const l = line(root);
  assert.match(l, /^RENDERED TESTS SKIPPED FOR WANT OF ASSETS OR A BROWSER: 3/);
  assert.match(l, /assets/);
});

test('says so when a report is missing', () => {
  const root = rootWith({ studio: report(['passed']) });
  assert.match(line(root), /no report from media-studio/);
});
