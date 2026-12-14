import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routeLines, noteLines, checkNotes } from './lib/build-notes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARTS = [{ id: 'logo', producer: 'a' }, { id: 'sheet', producer: 'b' }];
const ROUTES = [{ id: 'solo', roles: { producers: { logo: 'c' } } },
  { id: 'other', roles: { producers: {} } }];
const text = (lines) => lines.join(' ').replace(/\s+/g, ' ');

test('a route producer is told what it also makes', () => {
  assert.match(text(routeLines('c', ROUTES, ARTS)),
    /In the `solo` route you also make: `logo`/);
});

test('the catalogue producer is told it hands the piece over', () => {
  assert.match(text(routeLines('a', ROUTES, ARTS)),
    /In the `solo` route you do not make `logo`; `c` does/);
  assert.deepEqual(routeLines('b', ROUTES, ARTS), []);
});

test('notes are joined, wrapped and listed; none, nothing', () => {
  const lines = noteLines('a', { a: [['one', 'two'], 'three'] });
  assert.equal(lines[1], '### Notes for your role');
  assert.deepEqual(lines.slice(3), ['- one two', '- three']);
  assert.deepEqual(noteLines('b', { a: ['x'] }), []);
  assert.deepEqual(noteLines('a', undefined), []);
});

test('a note for a role that is not in the org is refused', () => {
  assert.throws(() => checkNotes({ ghost: ['x'] }, [{ id: 'a' }]),
    /"ghost" is not an agent/);
  assert.doesNotThrow(() => checkNotes({ a: ['x'] }, [{ id: 'a' }]));
});

test('real files: the logo route is stated for the three roles', () => {
  const role = (id) => fs.readFileSync(
    path.join(ROOT, 'agents', id, 'agent.md'), 'utf8')
    .replace(/\s+/g, ' ');
  assert.match(role('logo-designer'), /In the `logo` route you also make:/);
  assert.match(role('logo-designer'), /`design-deliverable`, `brand-guidel/);
  assert.match(role('graphic-designer'),
    /In the `logo` route you do not make `design-deliverable`/);
  assert.match(role('creative-director'),
    /In the `logo` route you do not make `brand-guidelines`/);
});

test('real files: each new note lands in its agent file', () => {
  const notes = JSON.parse(fs.readFileSync(
    path.join(ROOT, 'org/role-notes.json'), 'utf8')).roles;
  for (const id of Object.keys(notes)) {
    const body = fs.readFileSync(
      path.join(ROOT, 'agents', id, 'agent.md'), 'utf8');
    assert.match(body, /### Notes for your role/, id);
  }
});
