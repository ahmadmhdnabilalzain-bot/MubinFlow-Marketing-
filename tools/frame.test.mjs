import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  withBreak, assertFails, edit, append, frame,
} from './lib/testkit.mjs';

const ROLE = 'role-pack';
const BRIEF = 'skills/role-pack/templates/brief.md';
const swap = (from, to) => (k) => edit(k, BRIEF, (t) => t.replace(from, to));

test('frame: the fixture template passes', () => {
  const { out } = withBreak(ROLE, () => {});
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /PASS frame/);
  assert.match(out.stdout, /PASS words/);
});

for (const key of ['Client', 'Version', 'Author', 'Status']) {
  test(`frame: missing ${key} line fails`, () => {
    const { out } = withBreak(ROLE, swap(new RegExp(`- ${key}:.*\\n`), ''));
    assertFails(out, 'frame', `"- ${key}:" is missing`);
  });
}

test('frame: a title without the artifact id fails', () => {
  const { out } = withBreak(ROLE, swap('# Name (`brief`)', '# Name'));
  assertFails(out, 'frame', 'naming `brief`');
});

test('frame: missing Open items fails', () => {
  const { out } = withBreak(ROLE, swap('## Open items', '## Other'));
  assertFails(out, 'frame', '"## Open items" is missing');
});

test('frame: missing Hand-off fails', () => {
  const { out } = withBreak(ROLE, swap('## Hand-off', '## Next'));
  assertFails(out, 'frame', '"## Hand-off" is missing');
});

test('frame: Hand-off before Open items fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(BRIEF, frame('brief')
    .replace('## Open items', '## X').replace('## Hand-off',
      '## Open items').replace('## X', '## Hand-off')));
  assertFails(out, 'frame', 'comes before');
});

test('frame: a heading after Hand-off in the block fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, BRIEF,
    (t) => t.replace('| By |\n', '| By |\n\n## Notes\n')));
  assertFails(out, 'frame', 'follows "## Hand-off"');
});

test('frame: a heading after the closing fence is allowed', () => {
  const { out } = withBreak(ROLE, (k) => append(k, BRIEF, '\n## Notes\n'));
  assert.equal(out.status, 0, out.stdout);
});

test('frame: an old heading name fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k, BRIEF,
    '\n## Risks and Dependencies\n'));
  assertFails(out, 'frame', 'old name "risks and dependencies"');
});

test('frame: Sign-off is missing when signOff is set', () => {
  const { out } = withBreak(ROLE, swap(/- Sign-off:.*\n/, ''));
  assertFails(out, 'frame', '"- Sign-off:" is missing');
});

test('frame: Sign-off names the wrong agent', () => {
  const { out } = withBreak(ROLE, swap('`signer-pack`', '`other-pack`'));
  assertFails(out, 'frame', 'does not name `signer-pack`');
});

test('frame: Sign-off present when signOff is null fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/templates/plain.md', frame('plain', 'signer-pack')));
  assertFails(out, 'frame', 'has no signOff');
});

test('frame: no Sign-off line when signOff is null passes', () => {
  const { out } = withBreak(ROLE, (k) => {
    k.write('skills/role-pack/templates/plain.md', frame('plain', null));
    append(k, 'skills/role-pack/SKILL.md',
      '- [templates/plain.md](templates/plain.md): read\n');
  });
  assert.equal(out.status, 0, out.stdout);
});

test('frame: a template for another agent artifact fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/templates/other.md', frame('other', null)));
  assertFails(out, 'frame', 'produced by someone-else');
});

test('frame: a template for an unknown artifact fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/templates/ghost.md', frame('ghost', null)));
  assertFails(out, 'frame', 'no artifact "ghost"');
});

test('frame: the old template of a document that is gone stays', () => {
  const list = (k, id) => k.write('org/old-pool-templates.json',
    JSON.stringify({ gone: [id] }));
  const gone = withBreak(ROLE, (k) => {
    list(k, 'ghost');
    k.write('skills/role-pack/templates/ghost.md', frame('ghost', null));
  });
  assert.doesNotMatch(gone.out.stdout, /no artifact "ghost"/);
  const made = withBreak(ROLE, (k) => {
    list(k, 'other');
    k.write('skills/role-pack/templates/other.md', frame('other', null));
  });
  assertFails(made.out, 'frame', 'calls it gone');
});

test('frame: a review template is not a catalogued document', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/templates/review-ghost.md', '# A review\n'));
  assert.match(out.stdout, /PASS frame/);
  assert.doesNotMatch(out.stdout, /review-ghost.*no artifact/);
});

test('frame: only the prefix review- is spared', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/templates/a-review-ghost.md', '# A review\n'));
  assertFails(out, 'frame', 'no artifact "a-review-ghost"');
});

test('frame: shared packs are not checked', () => {
  const { out } = withBreak('shared-pack', (k) => k.write(
    'skills/shared-pack/templates/ghost.md', '# Ghost\n\nText.\n'));
  assert.doesNotMatch(out.stdout, /FAIL frame/);
});

const FENCE_FREE = (id) => frame(id).replace(/```\n/g, '');

test('frame: structure outside a fenced block fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(BRIEF, FENCE_FREE('brief')));
  assertFails(out, 'frame', '0 fenced blocks found');
});

test('frame: two fenced blocks fail', () => {
  const { out } = withBreak(ROLE, (k) => append(k, BRIEF,
    '\n```\nmore\n```\n'));
  assertFails(out, 'frame', '2 fenced blocks found');
});

test('frame: a header line outside the block fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(BRIEF, frame('brief')
    .replace('- Client: Fixture\n', '')
    .replace('```\n', '- Client: X\n```\n')));
  assertFails(out, 'frame', '"- Client:" is outside the fenced block');
});

test('frame: Open items must sit just before Hand-off', () => {
  const { out } = withBreak(ROLE, swap('## Hand-off',
    '## Notes\nText.\n\n## Hand-off'));
  assertFails(out, 'frame', 'Open items is not just before Hand-off');
});

test('frame: a repeated heading in the block fails', () => {
  const { out } = withBreak(ROLE, swap('## Open items',
    '## Summary\nAgain.\n\n## Open items'));
  assertFails(out, 'frame', 'heading "## Summary" repeats');
});
