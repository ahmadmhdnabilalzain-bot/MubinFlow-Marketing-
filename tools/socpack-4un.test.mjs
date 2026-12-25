// Social is two services (LEDGER 4un, 4uo): the packs must not say the
// content service does not post, that it replies to comments and DMs,
// a weekly count other than 4 or 7, a one-off or deposit billing, or that
// the ads service makes organic posts. Planted faults prove the scan.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  ALLOWED, applyAllowed, labelFaults, SCOPE, scanText, scopeFiles,
  treeFaults,
} from './lib/socpack-4un.mjs';

const rules = (text) => scanText('x.md', text).map((f) => f.rule);

test('the fixed tree has no wrong social claim', () => {
  const { real, unused } = treeFaults();
  assert.deepEqual(real.map((f) => `${f.rule} ${f.file}:${f.line}`), []);
  assert.deepEqual(unused, [], 'an allowed exception no longer needed');
});

test('planted: the content service does not post or publish', () => {
  for (const t of [
    'The agency makes the content and does not post it.',
    'On the content package the agency does not post.',
    'You download the zip and post it; we do not post.',
    'Posting is the scheduling service, bought apart.',
    'A client who asks is offered the scheduling service.',
    'No account is connected for a content client.',
    'Content-package clients get no access step.',
  ]) assert.ok(rules(t).includes('content-no-post'), t);
});

test('planted: the content service replies to comments or DMs', () => {
  for (const t of [
    'The agency answers comments and DMs only on a client yes.',
    'The agency replies to comments only if the client says yes.',
    'On the client\'s yes the agency answers comments and DMs.',
    'The content service also includes replies to comments.',
    'Reply to comments (yes or no, as for campaigns).',
  ]) assert.ok(rules(t).includes('content-replies'), t);
});

test('5dj: 12 and 24 pieces a month are the packages', () => {
  assert.ok(!rules('Each package is 12 or 24 pieces a month.')
    .includes('weekly-count'));
});

test('planted: a weekly count other than 4 or 7', () => {
  for (const t of [
    'The content package gives 3 pieces a week.',
    'The package is five posts a week for AED 5,000.',
    // the retired sizes, built from numbers so no line here sells them
    ...[[2, 30, ', AED 8,000'], [1, 16, '']].map(([n, size, price]) =>
      `Package ${n} is ${size} pieces a month${price}.`),
    'Package 2: two motion-graphics reels each week.',
    'The package is six pieces each week.',
  ]) assert.ok(rules(t).includes('weekly-count'), t);
});

test('planted: a one-off or deposit billing', () => {
  for (const t of [
    'The content package takes a 50 per cent deposit.',
    'The package is a one-off fee paid on delivery.',
    'The content service bills the balance on approval.',
    'Scheduling is a fixed AED 800 a month for the content package.',
  ]) assert.ok(rules(t).includes('billing'), t);
});

test('planted: the ads service is priced or makes organic posts', () => {
  assert.ok(rules('The ads management service is AED 3,000 a month.')
    .includes('ads-price'));
  assert.ok(rules('The ads management service publishes organic posts.')
    .includes('ads-organic'));
  assert.ok(rules('The campaigns package schedules the posts.')
    .includes('ads-organic'));
  assert.ok(rules('Social media campaigns package: pick the post.')
    .includes('old-name'));
});

test('planted: the old revision and price terms', () => {
  assert.ok(rules('Content gets one free change per piece (4ry).')
    .includes('old-term'));
  assert.ok(rules('Scheduling is the fixed AED 800 a period.')
    .includes('old-term'));
  assert.ok(rules('Paid ads management is one service at AED 3,000.')
    .includes('ads-price'));
});

test('planted: community material without the ads label', () => {
  const bare = '# Playbook: answer questions\n\n## Trigger\n\nA comment.\n';
  const f = 'skills/community/playbooks/answer-questions.md';
  assert.equal(labelFaults(f, bare).length, 1);
  const tagged = bare.replace('questions\n',
    'questions\n\n> Part of the ads management service (LEDGER 4uo).\n');
  assert.equal(labelFaults(f, tagged).length, 0);
  assert.equal(labelFaults('skills/zernio/comments-api.md', bare).length, 1);
});

test('allowed: the right statements raise nothing', () => {
  for (const t of [
    'The content service makes 4 pieces a week: package 1, AED 5,000.',
    'Package 2 is 7 pieces a week, AED 8,000, paid in advance.',
    'The ads management service makes no organic posts (4un).',
    'Posting is not part of the ads management service.',
    'The content service schedules and publishes through connected accounts.',
    'The content service does not reply; replies are the ads service\'s.',
    'No deposit: the package is paid in full in advance, monthly.',
    'The ads management service price is not set: it is quoted.',
    'Two reels a week on the 4-a-week package.',
  ]) assert.deepEqual(rules(t), [], t);
});

test('exceptions are listed by file and reason, and stay needed', () => {
  assert.ok(ALLOWED.length >= 1);
  for (const a of ALLOWED) {
    assert.ok(a.file && a.rule && a.contains, 'file, rule, phrase');
    assert.ok(a.reason.length > 20, `reason for ${a.file}`);
  }
  const stale = [{
    file: 'a.md', rule: 'billing', contains: 'zz', reason: 'r',
  }];
  assert.equal(applyAllowed([], stale).unused.length, 1);
});

test('the skipped files are the W-BRIEFING ones, with a reason', () => {
  assert.equal(SCOPE.skip.length, 2);
  assert.match(SCOPE.skipReason, /W-BRIEFING/);
});

test('the scan reads a tree and leaves the W-BRIEFING files alone', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'socpack-'));
  const put = (rel, text) => {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  };
  const bad = 'The agency does not post.\n';
  put('skills/social-media-manager/SKILL.md', bad);
  put('skills/social-media-manager/playbooks/briefing-open.md', bad);
  put('skills/social-media-manager/playbooks/other.md', bad);
  const files = scopeFiles(root);
  assert.deepEqual(files, ['skills/social-media-manager/playbooks/other.md']);
  const { real } = treeFaults(root, []);
  assert.equal(real.length, 1);
  assert.equal(real[0].rule, 'content-no-post');
});
