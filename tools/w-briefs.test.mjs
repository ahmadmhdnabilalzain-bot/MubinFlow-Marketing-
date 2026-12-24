// W-BRIEFS (LEDGER 4kg, 4lc): the four filed intake-chat runs each hold
// a brief that still passes the owner-terms gate, a complete question
// set, and the record that the Opus review and judging were held.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gateClientText } from './lib/owner-terms-gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const SERVICES = ['organic-social', 'search-optimisation',
  'logo-identity', 'paid-social'];
const filed = (s) => fs.readFileSync(path.join(root, 'docs',
  'verification', `w-briefs-${s}.txt`), 'utf8');
const briefOf = (t) => t.split('THE BRIEF (state.brief of the signed '
  + 'chat):\n')[1].split('\n\nGATE ')[0];

const theirsOf = (t) => [...t.matchAll(/^CLIENT \d+: (.*)$/gm)]
  .map((m) => m[1]);

for (const s of SERVICES) {
  test(`the filed ${s} brief passes the owner-terms gate`, () => {
    const brief = briefOf(filed(s));
    assert.ok(brief.length > 200, 'a brief is filed');
    // the client's own sums are theirs to state (5ca, 5120fb44e)
    assert.equal(gateClientText(brief, 'brief', theirsOf(filed(s))),
      brief);
    assert.doesNotMatch(brief, /\bAI\b|password:/i);
  });
  test(`the filed ${s} run is complete, held and handed over`, () => {
    const t = filed(s);
    assert.match(t, /^GATE gateClientText\(brief\): pass/m);
    assert.match(t, /missing=\[\]/);
    assert.match(t, /"enough":true/);
    assert.match(t, /OPUS REVIEW STEP: held \(4ua\); judging: held \(4sm\)/);
    assert.match(t, /^HAND-OVER: \{"ok":true/m);
    assert.match(t, /"pool":\{"services":\["[a-z-]+"\],"segments":\[\{/);
  });
}

test('the filed reply-gate run shows a refused-then-fixed reply', () => {
  const t = fs.readFileSync(path.join(root, 'docs', 'verification',
    'w-briefs-reply-gate-search-optimisation.txt'), 'utf8');
  const lines = t.split('\n');
  const at = lines.findIndex((l) => /sent back because: owner terms/
    .test(l) && /4kl/.test(l));
  assert.ok(at > 0, 'a reply was sent back for the AI term');
  assert.match(lines[at + 1], /\[try\] said:/);
  assert.doesNotMatch(lines[at + 1], /\bAI\b/);
  assert.match(t, /^GATE gateClientText\(brief\): pass/m);
});
