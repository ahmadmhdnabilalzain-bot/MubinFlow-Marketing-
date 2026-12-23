import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(`skills/${f}`, 'utf8');

const gone = [
  ['ai-search/ai-agent-readiness.md', 'US, Canada and Australia'],
  ['ai-search/third-party-citations.md', '15\n  per cent of AI summary'],
  ['ai-search/measurement.md', '900 adults'],
  ['ai-search/playbooks/audit.md', 'from a US IP'],
  ['uae-market/media-platforms.md', 'US$240m'],
  ['out-of-home/type-and-contrast.md', '300 candelas'],
  ['out-of-home/loops-and-motion.md', 'A UK code'],
  ['copywriter/frameworks/persuasion-and-manipulation.md', '1,818'],
  ['copywriter/playbooks/creator-scripts.md', '(US, sample'],
];

test('foreign figures removed by the M16 sweep stay out', () => {
  // a phrase may be wrapped differently when it comes back
  const flat = (s) => s.replace(/\s+/g, ' ');
  for (const [f, s] of gone) {
    assert.ok(!flat(read(f)).includes(flat(s)), `${f} still has: ${s}`);
  }
});

test('edge: out-of-home sources no longer list the UK code', () => {
  assert.ok(!read('out-of-home/sources.md').includes('Outsmart'));
});
