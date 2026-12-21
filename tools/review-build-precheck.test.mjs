// Review of W-BUILD-PRECHECK: the build's file doors, on fixture
// folders: no model, no picture and no paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { wordmarkFile } from './lib/preview-image.mjs';
import { screenFile } from './lib/preview-screens.mjs';
import { buildInputs } from './lib/build-assets.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'review-bp-'));
const at = (...p) => path.join(root, ...p);
const file = (name) => {
  fs.mkdirSync(path.dirname(at(name)), { recursive: true });
  fs.writeFileSync(at(name), 'x');
  return at(name);
};
file('outside/secret.svg');
file('brand/mark.svg');
file('brand/notes.json');
file('brand/mubinflow-wordmark-ink.svg');
file('shots/home.png');
file('shots/intake.json');
const order = { job: 'client', brandDir: at('brand'),
  screensDir: at('shots') };
const none = { missing: () => [] };

test('a logo name never reads outside the order\'s folders', () => {
  for (const logo of [at('outside/secret.svg'), '../outside/secret.svg',
    path.relative(process.cwd(), at('outside/secret.svg'))]) {
    assert.equal(wordmarkFile(order, {}, { logo }), undefined, logo);
  }
  assert.equal(wordmarkFile(order, {}, { logo: 'notes.json' }), undefined);
  assert.equal(wordmarkFile(order, {}, { logo: at('brand/mark.svg') }),
    at('brand/mark.svg'));
});

test('a screen id is a picture\'s name, never a path or another file', () => {
  for (const id of ['../outside/secret.svg', 'intake.json', 'intake']) {
    assert.equal(screenFile(id, order), undefined, id);
  }
  assert.equal(screenFile('home', order), at('shots/home.png'));
});

test('a screen upload\'s ref must be a picture', () => {
  const intake = at('in/signed.json');
  fs.mkdirSync(at('in'), { recursive: true });
  fs.writeFileSync(intake, JSON.stringify({ uploads: [{ name: 'pay.png',
    ref: at('shots/intake.json') }] }));
  assert.equal(screenFile('pay', { intake: { kind: 'chat', file: intake } }),
    undefined);
});

test('a concept that names the kept logos as one joined string', () => {
  assert.equal(wordmarkFile(order, {}, { logo: 'gone.svg, mark.svg' }),
    at('brand/mark.svg'));
});

test('a client job never gets our own wordmark', () => {
  assert.equal(wordmarkFile(order, {}), undefined);
  assert.equal(wordmarkFile({ ...order, brand: { kind: 'existing',
    logo: { file: 'gone.svg' } } }, {}), undefined);
  assert.equal(wordmarkFile({ ...order, job: 'agency-only', brand: {
    kind: 'existing', logo: { file: 'gone.svg' } } }, {}), undefined);
});

test('a logo made for the client and then missing stops the build', () => {
  const made = { ...order, brand: { kind: 'none' },
    logoJob: { approved: true, file: 'made.svg' } };
  assert.match(buildInputs(made, {}, none).refusal, /wordmark/);
  const real = file('jobs/made.svg');
  assert.deepEqual(buildInputs({ ...made, logoJob: { approved: true,
    file: real } }, {}, none).files, [real]);
});

test('the note names a wordmark only when one is given', () => {
  const r = buildInputs(order, { screenIds: ['home'] }, none);
  assert.match(r.note, /screenshots/);
  assert.doesNotMatch(r.note, /wordmark/);
});
