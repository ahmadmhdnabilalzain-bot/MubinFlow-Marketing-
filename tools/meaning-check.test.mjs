// The rule check is by meaning (LEDGER 5br): a word hit is a note to the
// reader, the reader reads whole sections, a finding still open blocks.
import './lib/order-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate, PieceBlocked, assertDeliverable } from
  './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { CONCEPT_GATES } from './lib/gate-rules-concept.mjs';
import { ideaFaults } from './lib/logo-symbol.mjs';
import { lookRefusal } from './lib/social-genfilm-look.mjs';
import { SERVICES } from './lib/knowledge-pool.mjs';
import { mendRules, readRules, SYSTEM } from './lib/rule-reader.mjs';
import { assertWhole, batchesOf, sectionsOf } from
  './lib/rule-sections.mjs';
import { isRuleRead, ruleAnswer } from './lib/rule-read-standin.mjs';
import { wordCheckFiles } from './lib/word-check-scan.mjs';
import { wordNotes } from './lib/word-notes.mjs';
import { ruleSeat, ruleFolder }
  from './lib/had-testkit.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const HARMLESS = 'Live music where people live; watch it live.';
const BADGE = 'Our system, marked live, for brokers.';
const opus = (text) => ({ text, model: 'claude-opus-5-6' });
const sec = [{ id: 's/rules', sha: 'x', listed: ['a.md'], files: [{
  path: 'a.md', sha: 'y', lines: 2,
  text: 'No product carries a readiness mark.\nSecond line.' }] }];

/** The reader's stand-in: finds the mark wherever the draft holds it. */
const finder = (o = {}) => async (r) => {
  const draft = r.task.split('--- the draft ---\n')[1].split('\n')[0];
  if (!draft.includes('marked live')) return opus(ruleAnswer(r.task));
  const j = JSON.parse(ruleAnswer(r.task));
  j.findings = [{ file: 'a.md', line: 1, words: 'marked live',
    why: 'a readiness mark on a product', fix: 'drop the mark' }];
  return opus(JSON.stringify({ ...j, ...o }));
};
const mend = async (d) => d.replace(', marked live,', '');

test('live in a harmless sense stands in every service', async () => {
  for (const service of SERVICES) {
    const notes = wordNotes(HARMLESS, [service]);
    assert.ok(notes.length >= 1, `${service}: the word is noted`);
    const out = await mendRules({ ...ruleFolder(),
      draft: HARMLESS, services: [service],
      notes, ask: async (r) => opus(ruleAnswer(r.task)),
      write: async () => assert.fail('nothing to mend') });
    assert.equal(out.record.status, 'clear', service);
    assert.equal(out.draft, HARMLESS);
    assert.equal(out.record.answers[0].breaks, false);
    assert.deepEqual(out.record.sections.map((s) => s.id),
      ['rules', 'order-steps'].map((x) => `${service}/${x}`));
    assert.ok(out.record.sections.every((s) => s.files.length > 0));
  }
});

test('live as a readiness mark is returned, mended, read again', async () => {
  const out = await mendRules({ ...ruleFolder(), draft: BADGE, sections: sec,
    notes: wordNotes(BADGE, ['website']), ask: finder(), write: mend });
  assert.equal(out.record.status, 'clear');
  assert.equal(out.record.history[0].findings[0].line, 1);
  assert.equal(out.record.rounds, 1);
  assert.doesNotMatch(out.draft, /marked live/);
});

test('set aside only by the reader, with its reason on record', async () => {
  const out = await mendRules({ ...ruleFolder(),
    draft: BADGE, sections: sec, notes: [],
    ask: finder({ setAside: { reason: 'the piece is only the mark' } }),
    write: async () => assert.fail('set aside, not mended') });
  assert.equal(out.record.status, 'set-aside');
  assert.equal(out.record.reason, 'the piece is only the mark');
});

test('a finding still open blocks the piece in the loop', async () => {
  const fake = fakeModel({ draft: () => BADGE,
    review: (c) => isRuleRead(c) ? '' : JSON.stringify({ adjustments: [],
      checked: c.segments.map((s) => ({ segment: s.id, reason: 'ok' })) }),
    adjust: (c) => JSON.stringify({ outcomes: JSON.parse(c.task.split(
      '--- adjustments ---\n')[1]).map((_, index) => ({ index,
      status: 'applied' })), text: BADGE }) });
  const talk = (c) => c.system.startsWith('Talk.')
    ? opus(ruleSeat(c, 'The mark is dropped.')) : fake(c);
  const ports = { config: config(false), sections: () => sec,
    folder: { dir: ruleFolder().rows },
    model: async (c) => isRuleRead(c) ? finder()(c) : talk(c) };
  await assert.rejects(generate(job(), ports), (e) => {
    assert.ok(e instanceof PieceBlocked);
    assert.equal(e.record.status, 'blocked');
    assert.equal(e.record.talks[0].state, 'confirmed');
    assert.ok(e.record.talks[0].turns.some((t) => t.kind === 'ruling'));
    assert.equal(e.record.findings[0].words, 'marked live');
    assert.throws(() => assertDeliverable({ content: BADGE, record: {
      job: 'j', rules: e.record } }), /the rule read is blocked/);
    return true;
  });
});

test('a note the reader upholds is never dropped', async () => {
  const out = await mendRules({ ...ruleFolder(), draft: HARMLESS, sections: sec,
    notes: [{ word: 'live' }], write: mend,
    ask: async (r) => opus(r.system.startsWith('Talk.')
      ? ruleSeat(r, 'The draft is held.') : JSON.stringify({ findings: [],
        notes: [{ index: 0, breaks: true, why: 'it marks a product' }] })) });
  assert.equal(out.record.status, 'blocked');
  assert.equal(out.record.talks[0].state, 'confirmed');
});

test('the reader is refused: an unanswered note, a made-up line, a '
  + 'writer\'s model', async () => {
  const read = (ask, notes = []) => readRules({ draft: BADGE,
    sections: sec, notes, ask });
  await assert.rejects(read(async () => opus('{"findings":[]}'),
    [{ word: 'live' }]), /not answered/);
  await assert.rejects(read(async () => opus(JSON.stringify({ findings: [{
    file: 'a.md', line: 9, words: 'marked live', why: 'w', fix: 'f' }] }))),
  /names no line/);
  await assert.rejects(read(async () => ({ text: '{"findings":[]}',
    model: 'claude-sonnet-5-6' })), /served by/);
});

test('a section not sent whole is refused', () => {
  const s = sectionsOf('website', { role: 'web-developer' });
  const b = batchesOf(s);
  assertWhole(s, b);
  assert.throws(() => assertWhole(s, b.slice(1)), /not sent whole/);
  const cut = s.map((x, i) => i ? x : { ...x, files: x.files.slice(1) });
  assert.throws(() => assertWhole(cut, batchesOf(cut)), /has no text/);
  assert.match(SYSTEM, /a word alone is never a fault/);
});

test('the moved checks drop nothing by a word', () => {
  assert.deepEqual(lookRefusal('A cinematic, perfect counter'), []);
  assert.deepEqual(ideaFaults({ says: 'a promise kept daily', why:
    'because they said so', subject: 'a rocket over a cup', rivals:
    ['cups'] }), []);
  assert.equal(CONCEPT_GATES.find((g) => g.id === 'live-only').run,
    undefined);
});

const known = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools',
  'fixtures', 'word-checks.json'), 'utf8')).files;

test('the tree scan: no unclassed word check beside a fault', () => {
  const fresh = wordCheckFiles(ROOT).filter((f) => !known().includes(f));
  assert.deepEqual(fresh, [], 'class it: a word hit is a note (5br)');
});

test('planted: a new check that drops by a word is found', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-'));
  fs.mkdirSync(path.join(root, 'tools', 'lib'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'lib', 'drop.mjs'),
    'export const f = (t) => /\\b(live|soon|beta)\\b/.test(t)\n'
    + '  ? ["fault"] : [];\n');
  assert.deepEqual(wordCheckFiles(root), [path.join('tools', 'lib',
    'drop.mjs')]);
});
