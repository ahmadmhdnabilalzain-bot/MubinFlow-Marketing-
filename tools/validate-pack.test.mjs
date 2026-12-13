import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  build, withBreak, assertFails, edit, append,
} from './lib/testkit.mjs';

const ROLE = 'role-pack';

test('valid role pack passes', () => {
  const { out } = withBreak(ROLE, () => {});
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /RESULT: PASS/);
  assert.match(out.stdout, /WARN verification-note/);
});

test('valid shared pack passes', () => {
  const { out } = withBreak('shared-pack', () => {});
  assert.equal(out.status, 0, out.stdout);
});

test('frontmatter: extra key fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/SKILL.md',
    (t) => t.replace('description:', 'version: 2\ndescription:')));
  assertFails(out, 'frontmatter', 'SKILL.md:3 unexpected key version');
});

test('frontmatter: missing key fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/SKILL.md', '---\nname: role-pack\n---\n'));
  assertFails(out, 'frontmatter', 'missing key description');
});

test('frontmatter: name mismatch fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/SKILL.md',
    (t) => t.replace('name: role-pack', 'name: other-pack')));
  assertFails(out, 'frontmatter', 'must equal "role-pack"');
});

test('frontmatter: description over 1024 characters fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/SKILL.md',
    (t) => t.replace('A pack used only by tests.', 'x'.repeat(1025))));
  assertFails(out, 'frontmatter', 'limit 1024');
});

test('frontmatter: angle bracket in description fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/SKILL.md',
    (t) => t.replace('only by tests.', 'only <by> tests.')));
  assertFails(out, 'frontmatter', 'contains < or >');
});

test('files: a .txt file fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.write('skills/role-pack/notes.txt', 'text'));
  assertFails(out, 'files', 'notes.txt');
});

test('files: agent-notes.md fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.write('skills/role-pack/agent-notes.md', '# Notes\n'));
  assertFails(out, 'files', 'agent-notes.md');
});

test('files: a second directory level fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.write('skills/role-pack/playbooks/deep/x.md', '# X\n'));
  assertFails(out, 'files', 'playbooks/deep');
});

test('files: an empty file fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.write('skills/role-pack/playbooks/two.md', ''));
  assertFails(out, 'files', 'two.md');
});

test('length: a 301-line file fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/tools.md', '# Tools\n'.repeat(301)));
  assertFails(out, 'length', 'tools.md:301');
});

test('length: sources.md has no line limit', () => {
  const { out } = withBreak(ROLE, (k) =>
    append(k, 'skills/role-pack/sources.md', '\n'.repeat(400)));
  assert.equal(out.status, 0, out.stdout);
});

// Pads SKILL.md with whole lines until it holds exactly `total` lines.
const padSkill = (total) => (k) => {
  const rel = 'skills/role-pack/SKILL.md';
  const text = k.read(rel);
  const have = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  k.write(rel, text + 'More.\n'.repeat(total - have));
};

test('length: SKILL.md at 250 lines passes', () => {
  const { out } = withBreak(ROLE, padSkill(250));
  assert.equal(out.status, 0, out.stdout);
});

test('length: SKILL.md at 251 lines fails', () => {
  const { out } = withBreak(ROLE, padSkill(251));
  assertFails(out, 'length', 'SKILL.md:251');
});

test('router: a file missing from SKILL.md fails', () => {
  const { out } = withBreak(ROLE, (k) =>
    k.write('skills/role-pack/playbooks/extra.md', '# Extra\n'));
  assertFails(out, 'router', 'playbooks/extra.md');
});

test('links: a broken in-pack link fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/playbooks/one.md', '\n[x](two-gone.md)\n'));
  assertFails(out, 'links', 'one.md:5');
});

test('links: a link to ../other/file.md fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\n[x](../other/file.md)\n'));
  assertFails(out, 'links', 'leaves the pack');
});

test('links: a deep link into a role pack fails', () => {
  const { out } = withBreak(ROLE, (k) => {
    k.write('skills/other-role/extra.md', '# Extra\n');
    append(k, 'skills/role-pack/tools.md', '\n[x](../other-role/extra.md)\n');
  });
  assertFails(out, 'links', 'leaves the pack');
});

test('links: a deep link to a file in a shared pack passes', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\n[x](../shared-pack/topic.md)\n'));
  assert.equal(out.status, 0, out.stdout);
});

test('links: a link to a missing file in a shared pack fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\n[x](../shared-pack/gone.md)\n'));
  assertFails(out, 'links', 'broken link');
});

test('links: inline https link outside sources.md fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\n[x](https://example.com/a)\n'));
  assertFails(out, 'links', 'cite by source id');
});

test('links: deferred link to an absent shared pack passes', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/uae.md', '\n[x](../uae-market/SKILL.md)\n'));
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /deferred links: 1/);
});

test('links: link to a present shared pack passes', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/uae.md', '\n[x](../shared-pack/SKILL.md)\n'));
  assert.equal(out.status, 0, out.stdout);
  assert.match(out.stdout, /deferred links: 0/);
});

test('links: a link to the generated studio-catalogue passes', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/uae.md', '\n[x](../studio-catalogue/SKILL.md)\n'));
  assert.equal(out.status, 0, out.stdout);
});

test('structure: missing uae.md fails', () => {
  const { out } = withBreak(ROLE, (k) => k.remove('skills/role-pack/uae.md'));
  assertFails(out, 'structure', 'uae.md is missing');
});

test('structure: too few playbooks fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.remove('skills/role-pack/playbooks/two.md'));
  assertFails(out, 'structure', '1 .md files in playbooks/');
});

test('structure: missing template id fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.remove('skills/role-pack/templates/brief.md'));
  assertFails(out, 'structure', 'template brief is missing');
});

test('structure: shared pack with too few topic files fails', () => {
  const { out } = withBreak('shared-pack',
    (k) => k.remove('skills/shared-pack/topic.md'));
  assertFails(out, 'structure', '0 topic files');
});


const LIB = 'skills/role-pack/library/x';
const libPack = (indexBody) => (k) => {
  append(k, 'skills/role-pack/SKILL.md',
    '\n- [Library x](library/x/index.md): read for the studied x.\n');
  k.write(`${LIB}/index.md`, `# X\n\n${indexBody}`);
  k.write(`${LIB}/a.md`, '# A\n\nA fact. [S1]\n');
};

test('library: an indexed file routes through its group index', () => {
  const { out } = withBreak(ROLE,
    libPack('- [A](a.md): read for a.\n'));
  assert.equal(out.status, 0, out.stdout);
});

test('library: a file no index links fails the router', () => {
  const { out } = withBreak(ROLE, libPack('No links yet.\n'));
  assertFails(out, 'router', 'library/x/a.md');
});

test('files: a two-level directory not named library fails', () => {
  const { out } = withBreak(ROLE,
    (k) => k.write('skills/role-pack/other/x/a.md', '# A\n'));
  assertFails(out, 'files', 'other/x');
});
