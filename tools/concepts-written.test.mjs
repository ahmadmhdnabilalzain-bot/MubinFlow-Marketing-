import test from 'node:test';
import assert from 'node:assert/strict';
import {
  renderConceptsWritten, writtenProblems,
} from './lib/concepts-written.mjs';

const concept = (id, extra = {}) => ({ id, status: 'approved',
  headline: 'One platform', centralIdea: 'An engine per sector.',
  sectorPattern: 'suite-first', heroTreatment: 'A turning graphite core.',
  motion: 'One slow camera path.', layout: ['Header', 'Hero'],
  suite: { live: ['A - Brokers'], coming: ['A - Legal'],
    how: 'Live marks name their product.' }, ...extra });
const body = { theIdea: 'Five ways in.', landingConcepts: [concept('c1'),
  concept('c2'), { ...concept('c3'), status: 'rejected' }] };

test('each approved concept is written with every part, rejected left '
  + 'out', () => {
  const t = renderConceptsWritten({ body }, 'demo');
  for (const p of ['Idea.', 'Sector pattern.', 'First screen.',
    'Page order.', 'Products.', 'Motion and 3D.', 'A - Brokers',
    'A - Legal']) assert.ok(t.includes(p), p);
  assert.equal((t.match(/^## /gm) ?? []).length, 2);
});

test('a concept with no sector pattern cannot be written up', () => {
  const b = { landingConcepts: [concept('c1', { sectorPattern: '' })] };
  assert.match(writtenProblems(b).join(), /no sector pattern/);
  assert.throws(() => renderConceptsWritten(b), /cannot write up/);
});

test('AI in a headline and a compliance claim are refused', () => {
  const b = { landingConcepts: [concept('c1', { headline: 'AI first' })] };
  assert.throws(() => renderConceptsWritten(b), /AI is never the headline/);
  const c = { landingConcepts: [concept('c1', { centralIdea:
    'Certified by a regulator.' })] };
  assert.throws(() => renderConceptsWritten(c), /compliance claim/);
});

test('the pattern id ai-front-door is shown in plain words, not refused',
  () => {
    const b = { landingConcepts: [concept('c1', { sectorPattern:
      'ai-front-door' })] };
    const t = renderConceptsWritten(b);
    assert.match(t, /assistant-first front page/);
    assert.doesNotMatch(t, /ai-front-door/i);
  });
