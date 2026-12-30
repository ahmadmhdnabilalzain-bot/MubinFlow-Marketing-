// The step table (LEDGER 4zt): every step name the code gives a model
// call on an order has its row, read off the code itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { actionMap, isDocument, ROOT } from './lib/actions.mjs';
import { rowOf, stepTable } from './lib/action-steps.mjs';

// the files that make an order's model calls: social, website, logo
const ORDER = new RegExp('^(social-(?!study|briefing|3d|order-scen)'
  + '|site-(?!provenance|client|launch|build-run)|website-|logo-live|make-'
  + '|concept-(?!bench)|card-(?!art|path|steps|pick)|build-match|bar-'
  + '|client-flow|picture-judge|preview-|people-|gen-loop-chat|arabic-head)');
const skip = /test|cases|testkit|-live\.mjs|fixtures|scenario|fake|standin/;

const files = () => ['tools', 'tools/lib'].flatMap((d) => fs.readdirSync(
  path.join(ROOT, d)).filter((f) => f.endsWith('.mjs') && ORDER.test(f)
    && !skip.test(f.replace('logo-live', 'logo')))
  .map((f) => `${d}/${f}`));

// a step name as the code writes it; `${...}` stands for "x"
const NAMES = [/\bstep: *(['"`])((?:(?!\1).)+)\1/g,
  /\b(?:door|send)\( *(['"`])((?:(?!\1).)+)\1/g];
// the film tool's steps carry their piece: `p3-rescene`
const FILM = /\bmetered\( *(['"`])((?:(?!\1).)+)\1/g;
// a name that is all template is checked where its parts are written
const TEMPLATED = /^x([-_]x)*([-_](en|ar|tx|repair(-x)?|review))?$/;
// not the step of a model call
const NOT = new Set(['spec', 'pick-lock', 'done', 'ready-to-judge',
<<<<<<< HEAD
  'answers-x-vx', 'ruled-x-vx', // a document's own guides (docsOf)
  'intake', 'logo-job', 'floor-guidelines',
||||||| merged common ancestors
  'answers-x-vx', // a document's own guides (action-steps docsOf)
  'intake', 'logo-job', 'floor-guidelines',
=======
  'answers-x-vx', // a document's own guides (action-steps docsOf)
  'intake', 'logo-job',
>>>>>>> origin/claude/w-fourth-join
  'council-record', 'website-concept', 'documents-ready', 'generate',
  'documents-approved', 'documents-changed', 'site-icons', 'none', 'x',
  'optimise-pictures', 'draft', 'review', 'adjust', 'make', 'guide-audit',
  'guide-gap',
  // the client's turn on a film's script (4xa): no call
  'website-film-script']);

export function namesIn(text, film = false) {
  return [...NAMES.flatMap((re) => [...text.matchAll(re)].map((m) => m[2])),
    ...[...text.matchAll(FILM)].map((m) => (film ? 'p3-' : '') + m[2])]
    .map((n) => n.replace(/\$\{[^}]*\}/g, 'x')).filter((n) => /^[a-zA-Z0-9_-]+$/
      .test(n) && !TEMPLATED.test(n));
}

const known = (name, table) => NOT.has(name) || !!rowOf(name, table)
  || !!table.askSteps[name] || isDocument(name);

export const unlisted = (text, table = stepTable(), film = false) =>
  namesIn(text, film).filter((n) => !known(n, table));

test('every step name in the code has its row', () => {
  const found = files().flatMap((f) => unlisted(fs.readFileSync(
    path.join(ROOT, f), 'utf8'), undefined, f.endsWith('film-board.mjs'))
    .map((n) => `${f}: ${n}`));
  assert.deepEqual(found, []);
});

test('planted: a step in no row is found', () => {
  assert.deepEqual(unlisted("door('social-new', 'copywriter', c, o)"),
    ['social-new']);
  const table = stepTable();
  delete table.steps['social-ideas'];
  assert.deepEqual(unlisted("await door('social-ideas', r, fn)", table),
    ['social-ideas']);
});

test('every row and role names actions that are there', () => {
  const t = stepTable();
  const have = actionMap().actions;
  const rows = [...Object.values(t.steps), ...Object.values(t.askSteps)];
  for (const a of [...rows.flatMap((x) => x.actions),
    ...Object.values(t.roles).flat(), ...Object.values(t.pieces).flat()]) {
    assert.ok(have[a], a);
  }
  for (const [, to] of t.patterns) assert.ok(t.steps[to], to);
  for (const x of rows) assert.match(x.does, /^(make|judge|call)$/);
});

test('the social wiring declares no actions: a declared set would win '
  + 'over every step\'s own', () => {
  const src = fs.readFileSync(path.join(ROOT,
    'tools/lib/social-order-wiring.mjs'), 'utf8');
  assert.doesNotMatch(src, /\bactions\s*[:=]|\bACTIONS\b/);
});
