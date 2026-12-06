import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withBreak, assertFails, edit } from './lib/testkit.mjs';

const ROLE = 'role-pack';
const BRIEF = 'skills/role-pack/templates/brief.md';
const EX = 'skills/role-pack/examples/one.md';
const STATUS = '- Status: draft\n';
const AGENTS = [{ id: 'boss-pack', title: 'Boss Pack' },
  { id: 'rev-pack', title: 'Review Lead' }];

// Rewrites the catalogue: `brief` gets `extra`; `other` is someone else's.
function cat(k, extra = {}, other = {}) {
  const arts = [
    { id: 'brief', producer: 'role-pack', signOff: 'signer-pack', ...extra },
    { id: 'plain', producer: 'role-pack', signOff: null },
    { id: 'other', producer: 'someone-else', signOff: null, ...other },
  ];
  k.write('org/artifacts.json', JSON.stringify({ artifacts: arts }));
  k.write('org/org.json', JSON.stringify({ agents: AGENTS }));
}
const tpl = (line, extra, other) => (k) => {
  cat(k, extra, other);
  edit(k, BRIEF, (t) => t.replace(STATUS, STATUS + line));
};
const ex = (line, extra, other) => (k) => {
  cat(k, extra, other);
  edit(k, EX, (t) => t.replace(STATUS, STATUS + line));
};
const ok = (fn) => {
  const { out } = withBreak(ROLE, fn);
  assert.equal(out.status, 0, out.stdout);
};
const bad = (fn, check, needle) => assertFails(withBreak(ROLE, fn).out,
  check, needle);

test('status: a word that is not standard fails', () => {
  bad((k) => edit(k, BRIEF, (t) => t.replace(STATUS,
    '- Status: draft | done\n')), 'frame', 'offers "done"');
});

test('status: a subset of the standard words passes', () => {
  ok((k) => edit(k, BRIEF, (t) => t.replace(STATUS,
    '- Status: draft | in review |\n  signed off\n')));
});

test('reviews: a line without catalogue reviewers fails', () => {
  bad(tpl('- Reviews: `rev-pack`: agree\n'), 'frame', 'has no reviewers');
});

test('reviews: a line naming a listed reviewer passes', () => {
  ok(tpl('- Reviews: `rev-pack`: agree\n', { reviewers: ['rev-pack'] }));
});

test('reviews: a line naming another agent fails', () => {
  bad(tpl('- Reviews: `boss-pack`: agree\n', { reviewers: ['rev-pack'] }),
    'frame', 'Reviews names boss-pack');
});

test('reviews: an example naming another agent fails', () => {
  bad(ex('- Reviews: `boss-pack`: agree\n', { reviewers: ['rev-pack'] }),
    'examples', 'Reviews names boss-pack');
});

test('reviews: an example without the line passes', () => {
  ok((k) => cat(k, { reviewers: ['rev-pack'] }));
});

const APPROVAL = { approval: { by: 'boss-pack', when: 'major' } };

test('approval: a missing line fails when the catalogue has one', () => {
  bad((k) => cat(k, APPROVAL), 'frame', '"- Approval:" is missing');
});

test('approval: a line naming the approver passes', () => {
  ok(tpl('- Approval: `boss-pack`, 2026-12-06\n', APPROVAL));
});

test('approval: a line naming another agent fails', () => {
  bad(tpl('- Approval: `rev-pack`, 2026-12-06\n', APPROVAL), 'frame',
    'does not name `boss-pack`');
});

test('approval: a line without a catalogue approval fails', () => {
  bad(tpl('- Approval: `boss-pack`\n'), 'frame', 'has no approval');
});

const BUILT = '- Built from: `other` v1,\n  call notes\n';

test('built from: an artifact the author consumes passes', () => {
  ok(tpl(BUILT, {}, { consumers: ['role-pack'] }));
});

test('built from: consumers "all" passes', () => {
  ok(tpl(BUILT, {}, { consumers: ['all'] }));
});

test('built from: an artifact the author does not use fails', () => {
  bad(tpl(BUILT, {}, { consumers: ['x-pack'] }), 'frame',
    'Built from names other');
});

test('built from: a wrapped line is read to its end', () => {
  bad(tpl('- Built from: `brief` v1,\n  `other` v1\n', {},
    { consumers: [] }), 'frame', 'Built from names other');
});

test('built from: an example names an unused artifact', () => {
  bad(ex(BUILT, {}, { consumers: ['x-pack'] }), 'examples',
    'Built from names other');
});

const ROW = '| To | What they do next | By |';
const rows = (text) => (k) => {
  cat(k, { consumers: ['boss-pack', 'rev-pack'] });
  edit(k, BRIEF, (t) => t.replace(ROW, `${ROW}\n${text}`));
};

test('hand-off: a consumer without a row fails', () => {
  bad(rows('| `boss-pack` | Act | Friday |'), 'frame',
    'no row for consumer rev-pack');
});

test('hand-off: rows by id and by title, any case, pass', () => {
  ok(rows('| `boss-pack` | Act | Fri |\n| review LEAD | Act | Fri |'));
});

test('hand-off: consumers "all" are skipped', () => {
  ok((k) => cat(k, { consumers: 'all' }));
});
