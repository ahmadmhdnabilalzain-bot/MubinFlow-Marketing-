// LEDGER 5dq: a signed brief has no unanswered question, and after
// payment the client is asked for no new fact. No surface is left that
// could put such a question to the client.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tracked } from './lib/old-ways.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SOURCE = /^(apps|packages)\/[^/]+\/src\/.*\.(tsx?|mjs)$/;
const sources = tracked(ROOT).filter((f) => SOURCE.test(f)
  && fs.existsSync(path.join(ROOT, f)));

test('no notice to a client is a question', () => {
  const words = read('packages/notify/src/words.ts');
  const list = /export const KINDS = \[([^\]]*)\]/.exec(words)[1];
  const kinds = [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  // a new kind is added here only after it is read for 5dq;
  // issue-asked asks for the client's comment on work shown to them
  assert.deepEqual(kinds, ['concepts-ready', 'brief-to-approve',
    'round-done', 'site-delivered', 'site-live', 'reminder',
    'issue-asked', 'new-message']);
});

test('the client API and the portal have no road for questions', () => {
  const routes = read('packages/client-api/src/routes.ts');
  assert.doesNotMatch(routes, /question/i);
  assert.doesNotMatch(read('packages/client-api/src/schemas.ts'),
    /openQuestions|AnswerBody/);
  assert.deepEqual(sources.filter((f) =>
    /apps\/web\/src\/app\/client\/.*question/i.test(f)), []);
});

test('no code reads a signed brief for questions to the client', () => {
  const old = new RegExp('marketingQuestionsView|openQuestionFor'
    + '|questionsOf\\b|saveAnswersOf|answerQuestion\\b|sendQuestions'
    + '|questionWaiting|"question-waiting"');
  assert.deepEqual(sources.filter((f) => old.test(read(f))), []);
});

test('the brief format holds no question and names nobody to ask', () => {
  const shape = read('org/shapes/client-brief.json');
  assert.doesNotMatch(shape, /questionsForClient|askedOf/);
});
