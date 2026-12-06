import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  build, withBreak, assertFails, edit, append,
} from './lib/testkit.mjs';

const ROLE = 'role-pack';

test('sources: a block missing retrieved fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/sources.md',
    (t) => t.replace('- retrieved: 2026-12-06\n', '')));
  assertFails(out, 'sources', 'S1 is missing key retrieved');
});

test('sources: a bad tier fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/sources.md',
    (t) => t.replace('- tier: P', '- tier: Z')));
  assertFails(out, 'sources', 'tier must be P, S or X');
});

test('sources: a bad url fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k, 'skills/role-pack/sources.md',
    (t) => t.replace('https://example.com/1', 'example.com/1')));
  assertFails(out, 'sources', 'url must start with');
});

test('sources: a duplicate id fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/sources.md', `\n${k.source(1)}`));
  assertFails(out, 'sources', 'duplicate id S1');
});

test('sources: too few sources fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'skills/role-pack/sources.md', `# Sources\n\n${k.source(1)}`));
  assertFails(out, 'sources', '1 sources; need at least 2');
});

test('citations: a citation to an unknown id fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\nA fact. [S9]\n'));
  assertFails(out, 'citations', 'tools.md:5 cites S9');
});

test('citations: an uncited source fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/sources.md', `\n${k.source(3)}`));
  assertFails(out, 'citations', 'S3 is never cited');
});

test('citations: tags inside fenced code are ignored', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md',
    '\n```\n[S9] and [x](gone.md)\n```\n'));
  assert.equal(out.status, 0, out.stdout);
});

test('placeholders: TODO fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\nTODO fill in\n'));
  assertFails(out, 'placeholders', 'tools.md:5');
});

test('placeholders: lorem ipsum in an eval file fails', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'evals/role-pack/rubric.md', '\nLorem Ipsum\n'));
  assertFails(out, 'placeholders', 'evals/role-pack/rubric.md');
});

test('evals: seven scenarios fails', () => {
  const { out } = withBreak(ROLE, (k) => k.write(
    'evals/role-pack/scenarios.md', k.scenarios(7)));
  assertFails(out, 'evals', '7 scenarios');
});

test('evals: scenarios split across files are summed', () => {
  const { out } = withBreak(ROLE, (k) => {
    k.write('evals/role-pack/scenarios.md', k.scenarios(4));
    k.write('evals/role-pack/scenarios-more.md', k.scenarios(4));
  });
  assert.equal(out.status, 0, out.stdout);
});

test('evals: a missing rubric fails', () => {
  const { out } = withBreak(ROLE, (k) => k.remove('evals/role-pack/rubric.md'));
  assertFails(out, 'evals', 'rubric.md');
});

test('evals: a shared pack with 14 questions fails', () => {
  const { out } = withBreak('shared-pack', (k) => k.write(
    'evals/shared-pack/questions.md', k.questions(14)));
  assertFails(out, 'evals', '14 questions; need 15');
});

test('--all lists absent packs without failing', () => {
  const k = build();
  try {
    const out = k.run(['--all']);
    assert.equal(out.status, 0, out.stdout);
    assert.match(out.stdout, /ABSENT uae-market/);
    assert.match(out.stdout, /ABSENT absent-pack/);
    assert.match(out.stdout, /ALL: 2 validated, 2 absent, 0 failed/);
  } finally {
    k.clean();
  }
});

test('--all fails when a present pack is broken', () => {
  const k = build();
  try {
    k.remove('skills/role-pack/uae.md');
    assert.equal(k.run(['--all']).status, 1);
  } finally {
    k.clean();
  }
});

test('--json output parses', () => {
  const k = build();
  try {
    k.remove('skills/role-pack/uae.md');
    const out = k.run(['skills/role-pack', '--json']);
    assert.equal(out.status, 1);
    const data = JSON.parse(out.stdout);
    assert.equal(data.pack, 'role-pack');
    assert.equal(data.result, 'FAIL');
    assert.ok(data.problems.some((p) => p.check === 'structure'));
    assert.deepEqual(Object.keys(data.stats.sources),
      ['total', 'P', 'S', 'X']);
    assert.equal(typeof data.stats.deferredLinks, 'number');
    assert.ok(Array.isArray(data.warnings));
  } finally {
    k.clean();
  }
});

test('unknown pack fails', () => {
  const k = build();
  try {
    k.write('skills/mystery/SKILL.md', '# x\n');
    const out = k.check('mystery');
    assert.equal(out.status, 1);
    assert.match(out.stdout, /FAIL config: .*unknown pack "mystery"/);
  } finally {
    k.clean();
  }
});

test('bad usage exits 2', () => {
  const k = build();
  try {
    assert.equal(k.run([]).status, 2);
    assert.equal(k.run(['--bogus']).status, 2);
    assert.equal(k.run(['--all', 'skills/role-pack']).status, 2);
  } finally {
    k.clean();
  }
});

test('sources: a wrapped supports value passes and is joined', () => {
  const { out } = withBreak(ROLE, (k) => edit(k,
    'skills/role-pack/sources.md',
    (t) => t.replace('- supports: a claim', '- supports: a claim\n  more')));
  assert.equal(out.status, 0, out.stdout);
});

test('sources: a continuation after url fails', () => {
  const { out } = withBreak(ROLE, (k) => edit(k,
    'skills/role-pack/sources.md',
    (t) => t.replace('/1\n', '/1\n  extra\n')));
  assertFails(out, 'sources', 'unexpected line in S1');
});

test('placeholders: a masked phone format is allowed', () => {
  const { out } = withBreak(ROLE, (k) => append(k,
    'skills/role-pack/tools.md', '\nCall 05X XXX XXXX\n'));
  assert.equal(out.status, 0, out.stdout);
});
