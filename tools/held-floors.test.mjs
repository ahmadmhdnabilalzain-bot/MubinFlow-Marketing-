// A pack an agent holds as its own work keeps a role pack's floors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build, edit, assertFails, frame } from './lib/testkit.mjs';

const PACK = 'skills/shared-pack';
const FLOORS = { heldBy: 'role-pack', minPlaybooks: 2, minFrameworks: 1,
  minExamples: 1, templates: ['brief'] };
const OWN = ['playbooks/one.md', 'playbooks/two.md', 'frameworks/one.md',
  'examples/one.md', 'templates/brief.md'];

// The held packs of the chart, each with the role that holds it.
const HOLDERS = {
  'business-kit': 'logo-designer',
  'colour-grading': 'film-editor',
  community: 'social-media-manager',
  compositing: 'film-editor',
  costing: 'project-manager',
  'sound-design': 'film-editor',
  trends: 'social-media-manager',
};

// The shared fixture pack, held by the role, with everything it owes.
function held(drop) {
  const k = build();
  edit(k, 'org/packs.json', (t) => {
    const data = JSON.parse(t);
    Object.assign(data.packs['shared-pack'], FLOORS);
    return JSON.stringify(data);
  });
  for (const f of OWN.filter((x) => x !== drop)) {
    k.write(`${PACK}/${f}`, f.startsWith('templates/')
      ? frame('brief') : `# ${f}\n\nBody text.\n`);
    edit(k, `${PACK}/SKILL.md`, (t) => `${t}- [${f}](${f}): read\n`);
  }
  try {
    return k.check('shared-pack');
  } finally {
    k.clean();
  }
}

test('a held pack with all it owes has no structure fault', () => {
  assert.doesNotMatch(held().stdout, /FAIL structure/);
});

test('a held pack short of a playbook fails', () => {
  assertFails(held('playbooks/two.md'), 'structure', 'playbooks/');
});

test('a held pack short of a framework fails', () => {
  assertFails(held('frameworks/one.md'), 'structure', 'frameworks/');
});

test('a held pack short of an example fails', () => {
  assertFails(held('examples/one.md'), 'structure', 'examples/');
});

test('a held pack without a listed template fails', () => {
  assertFails(held('templates/brief.md'), 'structure', 'template brief');
});

test('every held pack in the chart states its own floors', () => {
  const { packs } = JSON.parse(fs.readFileSync(
    new URL('../org/packs.json', import.meta.url), 'utf8'));
  const own = Object.keys(packs).filter((p) => packs[p].heldBy).sort();
  const keys = ['minPlaybooks', 'minFrameworks', 'minExamples'];
  const without = own.filter((p) => keys.some((key) => !packs[p][key]));
  assert.deepEqual(Object.fromEntries(
    own.map((p) => [p, packs[p].heldBy])), HOLDERS);
  assert.deepEqual(without, []);
});
