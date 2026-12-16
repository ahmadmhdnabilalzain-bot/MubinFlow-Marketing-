// Test helper: builds small valid packs in a temp directory.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = path.dirname(fileURLToPath(import.meta.url));
export const VALIDATOR = path.resolve(here, '..', 'validate-pack.mjs');

const PACKS = {
  packs: {
    'role-pack': {
      kind: 'role', minPlaybooks: 2, minFrameworks: 1, minExamples: 1,
      minSources: 2, templates: ['brief'],
    },
    'shared-pack': {
      kind: 'shared', minTopicFiles: 1, minSources: 2, minQuestions: 15,
    },
    'uae-market': { kind: 'shared', minTopicFiles: 1, minSources: 1 },
    'industry-playbooks': {
      kind: 'shared', minTopicFiles: 1, minSources: 2, minQuestions: 15,
    },
    'absent-pack': { kind: 'shared' },
  },
};

const ARTIFACTS = { artifacts: [
  { id: 'brief', producer: 'role-pack', signOff: 'signer-pack' },
  { id: 'plain', producer: 'role-pack', signOff: null },
  { id: 'other', producer: 'someone-else', signOff: null },
] };

// A template with the standard frame, inside a fenced block.
export const frame = (id, signOff = 'signer-pack') => [
  `# ${id}`, '', '```', `# Name (\`${id}\`)`, '', '- Client: Fixture',
  '- Version: v1, 2026-12-06', '- Author: `role-pack`', '- Status: draft',
  ...(signOff ? [`- Sign-off: \`${signOff}\`, 2026-12-06`] : []),
  '', '## Summary', 'Text.', '', '## Open items',
  '| Item | Owner | Due |', '', '## Hand-off',
  '| To | What they do next | By |', '```', '',
].join('\n');

// A finished example of the `brief` artifact, matching its template.
export const example = (id = 'brief', signOff = 'signer-pack') => [
  `# Example (\`${id}\`)`, '', '- Client: Fixture Co',
  '- Version: v1, 2026-12-06', '- Author: `role-pack`', '- Status: draft',
  ...(signOff ? [`- Sign-off: \`${signOff}\`, 2026-12-06`] : []),
  '', '## Summary', 'Text.', '',
  '## Open items', '| Item | Owner | Due |', '', '## Hand-off',
  '| To | What they do next | By |', '',
].join('\n');

const source = (n) => [
  `## S${n}`, `- title: Source ${n}`, '- publisher: Example Body',
  `- url: https://example.com/${n}`, '- published: 2024-05',
  '- retrieved: 2026-12-06', '- tier: P', '- supports: a claim', '',
].join('\n');

const sources = () => `# Sources\n\n${source(1)}\n${source(2)}`;

const skill = (id, links) => [
  '---', `name: ${id}`, 'description: >-', '  A pack used only by tests.',
  '  Load it when a test needs it.', '---', '', `# ${id}`, '',
  ...links.map((l) => `- [${l}](${l}): read when testing`), '',
  'Business read: [know the business]('
    + '../industry-playbooks/know-the-business.md).', '',
].join('\n');

const ROLE_FILES = ['playbooks/one.md', 'playbooks/two.md',
  'frameworks/one.md', 'templates/brief.md', 'examples/one.md',
  'examples/finding.md', 'templates/plain.md', 'examples/plain.md',
  'checklists/one.md', 'uae.md', 'tools.md',
  'sources.md'];

function scenarios(n) {
  const out = ['# Scenarios', ''];
  for (let i = 1; i <= n; i += 1) out.push(`## Scenario ${i}`, 'Input.', '');
  return out.join('\n');
}

function questions(n) {
  const out = ['# Questions', ''];
  for (let i = 1; i <= n; i += 1) out.push(`### Q${i}`, 'Answer.', '');
  return out.join('\n');
}

export function build() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'packs-'));
  const write = (rel, text) => {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text);
  };
  write('org/packs.json', JSON.stringify(PACKS));
  write('org/artifacts.json', JSON.stringify(ARTIFACTS));
  const role = (rel, text) => write(`skills/role-pack/${rel}`, text);
  role('SKILL.md', skill('role-pack', ROLE_FILES));
  for (const f of ROLE_FILES) role(f, `# ${f}\n\nBody text.\n`);
  role('playbooks/one.md', '# One\n\nA fact. [S1]\n');
  role('templates/brief.md', frame('brief'));
  role('examples/one.md', example());
  role('templates/plain.md', frame('plain', null));
  role('examples/plain.md', example('plain', null));
  role('uae.md', '# UAE\n\nA fact. [S2]\n');
  role('sources.md', sources());
  write('evals/role-pack/scenarios.md', scenarios(8));
  write('evals/role-pack/rubric.md', '# Rubric\n\nScore 0 to 3.\n');
  write('skills/shared-pack/SKILL.md', skill('shared-pack',
    ['topic.md', 'sources.md']));
  write('skills/shared-pack/topic.md', '# Topic\n\nA fact. [S1] [S2]\n');
  write('skills/shared-pack/sources.md', sources());
  write('evals/shared-pack/questions.md', questions(15));
  write('skills/industry-playbooks/SKILL.md', skill('industry-playbooks',
    ['know-the-business.md', 'sources.md']));
  write('skills/industry-playbooks/know-the-business.md',
    '# Know the business\n\nA fact. [S1] [S2]\n');
  write('skills/industry-playbooks/sources.md', sources());
  write('evals/industry-playbooks/questions.md', questions(15));
  const run = (args) => spawnSync(process.execPath,
    [VALIDATOR, ...args, '--root', root], { encoding: 'utf8' });
  const check = (id) => run([`skills/${id}`]);
  return { root, write, run, check, scenarios, questions, source,
    sources, skill,
    read: (rel) => fs.readFileSync(path.join(root, rel), 'utf8'),
    remove: (rel) => fs.rmSync(path.join(root, rel), { recursive: true }),
    clean: () => fs.rmSync(root, { recursive: true, force: true }) };
}

// Builds a fixture, applies a break, returns the validator output.
export function withBreak(id, mutate) {
  const k = build();
  try {
    mutate(k);
    return { k, out: k.check(id) };
  } finally {
    k.clean();
  }
}

export function assertFails(out, check, needle) {
  assert.equal(out.status, 1, out.stdout + out.stderr);
  const hit = out.stdout.split('\n')
    .find((l) => l.startsWith(`FAIL ${check}:`));
  assert.ok(hit, `no FAIL ${check} line in:\n${out.stdout}`);
  if (needle) assert.ok(hit.includes(needle), `"${needle}" not in ${hit}`);
}

export const edit = (k, rel, fn) => k.write(rel, fn(k.read(rel)));
export const append = (k, rel, text) => edit(k, rel, (t) => t + text);
