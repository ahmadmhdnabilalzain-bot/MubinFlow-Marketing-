// The workflow gap list tool (LEDGER 4sy): the data is sound, the index
// is current, and each fault of a row is caught when planted.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  counts, DATA, INDEX, problems, refProblem, render, wrapText,
} from './lib/workflow-gaps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const data = () => JSON.parse(fs.readFileSync(path.join(root, DATA),
  'utf8'));
const LIVE = 'docs/verification/w-z-journeys.txt';
const base = () => ({ journeys: [{ id: 'j', name: 'J' }], rows: [{
  id: 'J-01', journey: 'j', step: 'sign-up', unit: 'u',
  code: 'tools/workflow-gaps.mjs:problems', test: 'tools/workflow-gaps.test'
    + '.mjs:the data is sound', live: LIVE, status: 'proven', gap: [] }] });
const withRow = (o) => { const d = base(); Object.assign(d.rows[0], o);
  return d; };

test('the data is sound: paths, names, statuses, live runs', () => {
  assert.deepEqual(problems(root, data()), []);
});

test('the index is current (a stale index fails here)', () => {
  const have = fs.readFileSync(path.join(root, INDEX), 'utf8');
  assert.equal(have, render(data()),
    'run: node tools/workflow-gaps.mjs --write');
});

test('every journey of the brief has rows, each step has an owner', () => {
  const d = data();
  const ids = d.journeys.map((j) => j.id);
  for (const j of ['website', 'logo', 'social-content', 'seo-geo',
    'social-campaigns', 'support', 'dashboard', 'site']) {
    assert.ok(ids.includes(j), j);
  }
  for (const r of d.rows) assert.ok(r.unit.length > 0, r.id);
});

test('counts add up to the rows', () => {
  const d = data();
  const { all } = counts(d);
  assert.equal(all.open + all.proven, d.rows.length);
});

test('the index fits the line limit', () => {
  for (const l of render(data()).split('\n')) {
    assert.ok(l.length <= 80, l);
  }
  assert.deepEqual(wrapText('aa bb cc', 5), ['aa bb', 'cc']);
});

test('planted: a code file that is not there', () => {
  const d = withRow({ code: 'tools/not-there.mjs:x' });
  assert.match(problems(root, d).join('\n'), /code file is not there/);
});

test('planted: a test name that is not in the file', () => {
  const gone = ['absent', 'name', 'planted'].join(' ');
  const d = withRow({ test: `tools/workflow-gaps.test.mjs:${gone}` });
  assert.match(problems(root, d).join('\n'), /test name is not in/);
});

test('planted: proven with no live run, or a live run not filed', () => {
  assert.match(problems(root, withRow({ live: null })).join('\n'),
    /needs a live run/);
  assert.match(problems(root, withRow({ live: 'docs/none.txt' }))
    .join('\n'), /live run is not filed/);
});

test('planted: proven with no code or no test', () => {
  assert.match(problems(root, withRow({ code: null })).join('\n'),
    /proven needs code/);
  assert.match(problems(root, withRow({ test: null })).join('\n'),
    /proven needs a test/);
});

test('planted: an open row that says nothing, a proven row with a gap',
  () => {
    assert.match(problems(root, withRow({ status: 'open', gap: [] }))
      .join('\n'), /says what is missing/);
    assert.match(problems(root, withRow({ gap: ['x'] })).join('\n'),
      /no gap/);
  });

test('planted: a duplicate id, an unknown journey, a journey with no row',
  () => {
    const d = base();
    d.rows.push({ ...d.rows[0] });
    assert.match(problems(root, d).join('\n'), /used twice/);
    assert.match(problems(root, withRow({ journey: 'zz' })).join('\n'),
      /unknown journey/);
    const e = base();
    e.journeys.push({ id: 'k', name: 'K' });
    assert.match(problems(root, e).join('\n'), /journey k has no row/);
  });

test('a step with no code is an open row saying so', () => {
  const d = withRow({ code: null, test: null, live: null, status: 'open',
    gap: ['no code found'] });
  assert.deepEqual(problems(root, d), []);
  assert.equal(refProblem(root, null, 'code'), null);
});

test('every row a journey test names is a row of the list', () => {
  const dir = path.join(root, 'tests/journeys');
  const open = new Set(data().rows.map((r) => r.id));
  let named = 0;
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/"((?:WEB|SOC|SEO|LOGO|CAM)-(?:\d\d|AR))"/g)) {
      named += 1;
      assert.ok(open.has(m[1]), `${f} names ${m[1]}, not a row of the list`);
    }
  }
  assert.ok(named >= 10, 'the journey tests name their open rows');
});

test('every open row says what blocks it; an owner row names a ruling',
  () => {
    const kinds = ['owner', 'build', 'knowledge'];
    for (const r of data().rows) {
      if (r.status !== 'open') {
        assert.equal(r.blocker, undefined, `${r.id}: proven has none`);
        continue;
      }
      assert.ok(kinds.includes(r.blocker), `${r.id}: blocker`);
      if (r.blocker === 'owner') {
        assert.match(r.ruling ?? '', /^4[a-z]{2}/, `${r.id}: ruling`);
      }
    }
  });
