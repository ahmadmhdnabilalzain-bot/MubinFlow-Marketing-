import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  build, withBreak, assertFails, edit, append, example,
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

test('links: a broken link wrapped over two lines fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/playbooks/one.md',
    '\n[a long\nlabel](two-gone.md)\n'));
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

const KIT = 'skills/role-pack/templates/kit';
const kit = (k, extra = {}) => {
  k.write(`${KIT}/package.json`, '{"name":"kit","dependencies":{}}\n');
  k.write(`${KIT}/readme.md`, '# Kit\n');
  k.write(`${KIT}/src/main.js`, 'export const a = 1;\n');
  for (const [rel, text] of Object.entries(extra)) {
    k.write(`${KIT}/${rel}`, text);
  }
};

test('starters: a valid starter passes', () => {
  const { out } = withBreak(ROLE, (k) => kit(k, {
    'src/deep/shader.glsl': 'void main() {}\n',
    'package-lock.json': '{}\n', '.gitignore': 'out\n',
    'public/logo.png': 'x', 'LICENCE.txt': 'Licence\n',
  }));
  assert.equal(out.status, 0, out.stdout);
});

test('starters: node_modules fails', () => {
  const { out } = withBreak(ROLE, (k) => kit(k,
    { 'node_modules/a/index.js': 'x\n' }));
  assertFails(out, 'starters', 'node_modules/');
});

test('starters: an oversized file fails', () => {
  const { out } = withBreak(ROLE, (k) => kit(k,
    { 'big.json': 'x'.repeat(8 * 1024 * 1024 + 1) }));
  assertFails(out, 'starters', 'over 8 MB');
});

test('starters: a missing readme fails', () => {
  const { out } = withBreak(ROLE, (k) => {
    kit(k);
    k.remove(`${KIT}/readme.md`);
  });
  assertFails(out, 'starters', 'no readme.md');
});

test('starters: an asset with no licence fails', () => {
  const { out } = withBreak(ROLE, (k) => kit(k,
    { 'public/model.glb': 'x' }));
  assertFails(out, 'starters', 'no licence file');
});

test('starters: gsap in dependencies fails', () => {
  const { out } = withBreak(ROLE, (k) => {
    kit(k);
    k.write(`${KIT}/package.json`,
      '{"name":"kit","dependencies":{"gsap":"3.12.0"}}\n');
  });
  assertFails(out, 'starters', 'dependency gsap');
});

test('starters: a dotfile or dist fails', () => {
  const { out } = withBreak(ROLE, (k) => kit(k, { '.env': 'A=1\n' }));
  assertFails(out, 'starters', 'dotfiles');
  const b = withBreak(ROLE, (k) => kit(k, { 'dist/a.js': 'x\n' }));
  assertFails(b.out, 'starters', 'dist/');
});

test('starters: a nested .md outside a starter still fails', () => {
  const { out } = withBreak(ROLE, (k) => {
    kit(k);
    k.write('skills/role-pack/templates/plain-dir/notes.md', '# N\n');
  });
  assertFails(out, 'files', 'templates/plain-dir');
});

test('business-read: a role pack without the link fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/SKILL.md',
    (t) => t.replace('../industry-playbooks/know-the-business.md', 'x.md')));
  assertFails(out, 'business-read', 'know-the-business.md');
});

test('business-read: a shared pack needs no link', () => {
  const { out } = withBreak('shared-pack', () => {});
  assert.equal(out.status, 0, out.stdout);
  assert.doesNotMatch(out.stdout, /business-read/);
});

// An agent's finished example may sit in the shared pack it holds.
const HELD = 'skills/shared-pack/examples/brief.md';
function heldExample(k, text) {
  edit(k, 'org/packs.json', (t) => {
    const p = JSON.parse(t);
    p.packs['shared-pack'].heldBy = ROLE;
    return JSON.stringify(p);
  });
  k.write('skills/role-pack/examples/one.md', '# one\n\nBody text.\n');
  if (text) k.write(HELD, text);
}

test('examples: one in the held pack counts for its holder', () => {
  const { out } = withBreak(ROLE, (k) => heldExample(k, example()));
  assert.doesNotMatch(out.stdout, /no finished example/);
});

test('examples: fails when neither own nor held pack has it', () => {
  const { out } = withBreak(ROLE, (k) => heldExample(k, null));
  assertFails(out, 'examples', 'no finished example for artifact brief');
});
