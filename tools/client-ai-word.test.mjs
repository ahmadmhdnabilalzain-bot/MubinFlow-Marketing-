// "smart", never "AI" in client-read text (LEDGER 4kl, 4to).
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {
  aiLines, clientAiFaults, CLIENT_DIRS, CLIENT_FILES,
} from './lib/client-ai-word.mjs';

test('no client-read text says "AI" as our own word', () => {
  assert.deepEqual(clientAiFaults(), []);
});

// No mark in the sources says which text a client reads, so the set is
// named in full: a file that leaves or joins it does so here, by name.
const READ_BY_CLIENTS = [
  'org/client-arabic/en.json', 'org/client-arabic/ar.json',
  'apps/web/src/server/site-reports.ts',
  'skills/account-manager/templates/agency-recommendation.md',
  'skills/client-onboarding/templates/client-brief.md',
  'skills/seo-specialist/templates/ranking-report.md',
  'skills/film-editor/templates/video-deliverable.md',
  'skills/graphic-designer/templates/design-deliverable.md',
  'skills/marketing-analyst/templates/client-report.md',
  'skills/account-manager/templates/client-update.md',
  'skills/copywriter/templates/website-copy.md',
  'skills/creative-director/templates/concept-cards.md',
  'skills/generation-specialist/templates/card-preview.md',
  'skills/client-onboarding/templates/onboarding-pack.md',
  'skills/client-onboarding/templates/access-checklist.md',
];

test('the scan covers exactly these files and the intake folder', () => {
  assert.deepEqual(CLIENT_FILES, READ_BY_CLIENTS);
  assert.deepEqual(CLIENT_DIRS, ['org/intake']);
  for (const f of [...CLIENT_FILES, ...CLIENT_DIRS]) {
    assert.ok(fs.existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
});

test('planted: English and Arabic AI wording is found', () => {
  assert.equal(aiLines('What should better AI-answer visibility bring')
    .length, 1);
  assert.equal(aiLines('Make your site readable by AI assistants').length, 1);
  assert.equal(aiLines('الظهور في إجابات الذكاء الاصطناعي').length, 1);
  assert.equal(aiLines('"title": "An AI search crawler is blocked"')
    .length, 1);
});

test('allowed: a code comment is internal', () => {
  assert.deepEqual(aiLines('/** AI visibility, from the pages. */'), []);
  assert.deepEqual(aiLines('// AI crawlers among them'), []);
});

test('allowed: integration of AI tools and named products', () => {
  assert.deepEqual(aiLines('The product integrates with AI tools.'), []);
  assert.deepEqual(aiLines('Shown in Google AI Overviews and AI Mode.'), []);
  assert.deepEqual(aiLines('smart-answer visibility and smart assistants'),
    []);
});
