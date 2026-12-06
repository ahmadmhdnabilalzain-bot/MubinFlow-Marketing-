import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withBreak, assertFails, edit, append } from './lib/testkit.mjs';

const ROLE = 'role-pack';
const EX = 'skills/role-pack/examples/one.md';
const swap = (from, to) => (k) => edit(k, EX, (t) => t.replace(from, to));
const fails = (fn, needle) => assertFails(withBreak(ROLE, fn).out,
  'examples', needle);

test('examples: the fixture example passes', () => {
  const { out } = withBreak(ROLE, () => {});
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /PASS examples/);
});

test('examples: an artifact of another agent fails', () => {
  fails(swap('(`brief`)', '(`other`)'), 'not an artifact this pack');
});

test('examples: an artifact without a template fails', () => {
  fails(swap('(`brief`)', '(`plain`)'), 'not an artifact this pack');
});

test('examples: a missing section fails', () => {
  fails(swap('## Summary\nText.\n\n', ''), 'heading 1 differs');
});

test('examples: an added section fails', () => {
  fails(swap('## Hand-off', '## Extra\nText.\n\n## Hand-off'),
    'heading 3 differs');
});

test('examples: a reordered section fails', () => {
  fails((k) => edit(k, EX, (t) => t.replace('## Summary', '## Z')
    .replace('## Open items', '## Summary').replace('## Z', '## Open items')),
  'heading 1 differs');
});

test('examples: the counts are reported', () => {
  fails(swap('## Summary\nText.\n\n', ''), '3 headings, example 2');
});

test('examples: a section number is part of the text', () => {
  fails(swap('## Summary', '## 1. Summary'), 'heading 1 differs');
});

test('examples: spacing inside a heading is ignored', () => {
  const { out } = withBreak(ROLE, swap('## Open items', '##  Open   items'));
  assert.equal(out.status, 0, out.stdout);
});

for (const key of ['Client', 'Version', 'Author', 'Status', 'Sign-off']) {
  test(`examples: a missing ${key} line fails`, () => {
    fails(swap(new RegExp(`- ${key}:.*\\n`), ''), `"- ${key}:" is missing`);
  });
}

test('examples: Author must match the template', () => {
  fails(swap('- Author: `role-pack`', '- Author: `other-pack`'),
    'Author names other-pack');
});

test('examples: Sign-off must match the template', () => {
  fails(swap('`signer-pack`', '`other-pack`'), 'Sign-off names other-pack');
});

test('examples: an angle-bracket placeholder fails', () => {
  fails(swap('- Client: Fixture Co', '- Client: <client>'),
    'value is a placeholder');
});

test('examples: a placeholder version fails', () => {
  fails(swap('v1, 2026-12-06', 'v<n>, 2026-12-06'),
    'value is a placeholder');
});

test('examples: Status pending fails', () => {
  fails(swap('- Status: draft', '- Status: pending'), '"pending"');
});

test('examples: a non-standard Status fails', () => {
  fails(swap('- Status: draft', '- Status: done'), 'not a standard status');
});

test('examples: a standard Status passes', () => {
  const { out } = withBreak(ROLE, swap('draft', 'signed off'));
  assert.equal(out.status, 0, out.stdout);
});

test('examples: a file that is not an artifact is not checked', () => {
  const { out } = withBreak(ROLE, (k) => {
    k.write('skills/role-pack/examples/finding.md',
      '# A finding\n\n## Anything\n- Status: pending\n');
    append(k, EX, '');
  });
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /examples that are not artifacts: 1/);
  assert.match(out.stdout, /examples\/finding\.md/);
});
