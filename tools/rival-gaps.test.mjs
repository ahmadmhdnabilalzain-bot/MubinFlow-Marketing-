// The rival gap list and its launch gate (LEDGER 4sl, 4sn, 4so, 4sq):
// every file is valid, every rival has a row for every aspect, no
// exception falls outside 4so, and a service with an open row is
// refused. Planted faults prove each check can fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ASPECTS, IDS_4UE, SERVICES, fileProblems, isAssistantApp,
  isSkippedRow,
  isTemplateRow, launchGate, readGaps, rivalsOf } from './lib/rival-gaps.mjs';
import { indexText } from './rival-gaps-index.mjs';
import fs from 'node:fs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const closed = (d) => { // a file with every row closed, for faults
  const c = clone(d);
  for (const r of c.rows) {
    if (r.exception) continue; // an exception stays one (4so)
    r.status = 'closed-with-proof'; r.proof = 'LEDGER.md';
    delete r.deferredBy; delete r.due; // after-launch rows too (4wa)
  }
  return c;
};

for (const s of SERVICES) {
  test(`${s}: the file is valid and covers every rival and aspect`, () => {
    assert.deepEqual(fileProblems(s, readGaps(s)), []);
  });
}

test('the rivals include the filed sources and the 4iq and 4ip picks', () => {
  const w = rivalsOf('website').map((r) => r.id);
  for (const id of ['horizonx', 'lusion', 'obys-agency', 'lovable',
    'figma', 'wix']) assert.ok(w.includes(id), id);
  assert.ok(rivalsOf('logo').length >= 9);
  assert.ok(rivalsOf('seo-geo').length >= 5);
  assert.ok(rivalsOf('social-campaigns').length >= 14);
  assert.equal(ASPECTS.length, 7);
});

test('the gate refuses a service with an open row', () => {
  for (const s of SERVICES) {
    const g = launchGate(s, readGaps(s));
    if (g.open.length > 0) assert.equal(g.ok, false, s);
  }
});

test('the gate opens when every row is closed with proof', () => {
  const g = launchGate('website', closed(readGaps('website')));
  assert.deepEqual(g.problems, []);
  assert.equal(g.ok, true);
});

test('planted: one open row blocks an otherwise closed service', () => {
  const d = closed(readGaps('logo'));
  d.rows[3].status = 'building';
  const g = launchGate('logo', d);
  assert.equal(g.ok, false);
  assert.deepEqual(g.open, [d.rows[3].id]);
});

test('planted: a missing aspect for a rival is named', () => {
  const d = closed(readGaps('seo-geo'));
  const gone = d.rows.shift();
  assert.ok(fileProblems('seo-geo', d)
    .includes(`no row: ${gone.rival} / ${gone.aspect}`));
});

test('planted: closed without proof, or with a missing file', () => {
  const d = closed(readGaps('website'));
  delete d.rows[0].proof;
  d.rows[1].proof = 'docs/nothing-here.md';
  const p = fileProblems('website', d).join('\n');
  assert.match(p, /closed without proof/);
  assert.match(p, /is not a file/);
});

test('planted: an exception must name 4so and a listed kind', () => {
  const ex = (e) => {
    const d = closed(readGaps('website'));
    Object.assign(d.rows[0], { status: 'exception', exception: e });
    return fileProblems('website', d).join('\n');
  };
  assert.match(ex({ ledger: '4sn', kind: 'outside-uae', why: 'x' }), /4so/);
  assert.match(ex({ ledger: '4so', kind: 'cheaper', why: 'x' }), /4so/);
  assert.match(ex({ ledger: '4so', kind: 'outside-uae' }), /4so/);
  assert.equal(ex({ ledger: '4so', kind: 'outside-uae', why: 'x' }), '');
});

test('planted: an exception status without an exception, and back', () => {
  const a = closed(readGaps('website'));
  a.rows[0].status = 'exception';
  assert.match(fileProblems('website', a).join(), /go together/);
  const b = closed(readGaps('website'));
  b.rows[0].exception = { ledger: '4so', kind: 'outside-uae', why: 'x' };
  assert.match(fileProblems('website', b).join(), /go together/);
});

test('planted: unknown rival, bad aspect, duplicate id, empty gap', () => {
  const d = closed(readGaps('logo'));
  d.rows[0].rival = 'nobody.example';
  d.rows[1].aspect = 'colour';
  d.rows[2].id = d.rows[3].id;
  d.rows[4].gap = ' ';
  const p = fileProblems('logo', d).join('\n');
  for (const re of [/unknown rival/, /aspect colour/, /duplicate row/,
    /gap is empty/]) assert.match(p, re);
});

test('planted: both or neither of aspect and capability', () => {
  const d = closed(readGaps('logo'));
  d.rows[0].capability = 'card export';
  delete d.rows[1].aspect;
  assert.match(fileProblems('logo', d).join(), /aspect or a capability/);
});

test('text may be a list of lines; a list of non-text is refused', () => {
  const d = closed(readGaps('logo'));
  d.rows[0].gap = ['a gap told', 'over two lines'];
  d.rows[1].gap = ['fine', 7];
  const p = fileProblems('logo', d).join('\n');
  assert.ok(!p.includes(d.rows[0].id));
  assert.match(p, new RegExp(`row ${d.rows[1].id}: gap is empty`));
});

test('4ti: no assistant or Figma app row is open or building', () => {
  for (const s of SERVICES) {
    const bad = readGaps(s).rows.filter((r) => isAssistantApp(r)
      && (r.status === 'open' || r.status === 'building'));
    assert.deepEqual(bad.map((r) => r.id), [], s);
  }
});

test('planted 4ti: an open app row fails; the exception passes', () => {
  const d = closed(readGaps('website'));
  const row = d.rows.find((r) => r.capability && isAssistantApp(r)
    && !IDS_4UE.includes(r.id));
  assert.ok(row, 'website has an assistant app row');
  assert.equal(row.exception.ledger, '4ti');
  const open = clone(d);
  const o = open.rows.find((r) => r.id === row.id);
  o.status = 'open'; delete o.exception;
  assert.match(fileProblems('website', open).join('\n'), /4ti/);
  o.status = 'exception';
  o.exception = { ledger: '4so', kind: 'outside-uae', why: 'x' };
  assert.match(fileProblems('website', open).join('\n'), /4ti exc/);
  const bad = clone(d);
  const b = bad.rows.find((r) => r.id === row.id);
  b.exception.kind = 'outside-uae';
  assert.match(fileProblems('website', bad).join('\n'),
    /4tk, 4ue, 4wb, 4wd, 4wy or 4wz/);
});

test('4tj: no template row is open or building', () => {
  for (const s of SERVICES) {
    const bad = readGaps(s).rows.filter((r) => isTemplateRow(r)
      && (r.status === 'open' || r.status === 'building'));
    assert.deepEqual(bad.map((r) => r.id), [], s);
  }
});

test('planted 4tj: an open template row, or a wrong ledger, fails', () => {
  const d = closed(readGaps('website'));
  const row = d.rows.find((r) => r.capability && isTemplateRow(r)
    && !IDS_4UE.includes(r.id));
  assert.ok(row, 'website has a template row');
  assert.equal(row.exception.ledger, '4tj');
  const a = clone(d), x = a.rows.find((r) => r.id === row.id);
  x.status = 'open'; delete x.exception;
  assert.match(fileProblems('website', a).join('\n'), /4tj/);
  x.status = 'exception';
  x.exception = { ledger: '4so', kind: 'outside-uae', why: 'x' };
  assert.match(fileProblems('website', a).join('\n'), /4tj exc/);
  x.exception = { ledger: '4tj', kind: 'outside-uae', why: 'x' };
  assert.match(fileProblems('website', a).join('\n'),
    /4tk, 4ue, 4wb, 4wd, 4wy or 4wz/);
  assert.equal(isTemplateRow({ capability: 'ready-made sector sites' }),
    true);
  assert.equal(isTemplateRow({ capability: 'scene editor' }), false);
});

test('4tk: no skipped row is open or building', () => {
  for (const s of SERVICES) {
    const bad = readGaps(s).rows.filter((r) => isSkippedRow(r)
      && (r.status === 'open' || r.status === 'building'));
    assert.deepEqual(bad.map((r) => r.id), [], s);
  }
});

test('planted 4tk: each skipped kind, and a client newsletter', () => {
  for (const c of ['game assets', 'online courses', 'labs page',
    'a newsletter sign-up']) {
    assert.equal(isSkippedRow({ capability: c }), true, c);
  }
  assert.equal(isSkippedRow({ capability: 'client newsletters',
    clientService: true }), false);
  assert.equal(isSkippedRow({ capability: 'scene editor' }), false);
  const d = closed(readGaps('website'));
  const row = d.rows.find((r) => r.capability && isSkippedRow(r));
  assert.equal(row.exception.ledger, '4tk');
  row.status = 'open'; delete row.exception;
  assert.match(fileProblems('website', d).join('\n'), /4tk/);
  row.status = 'exception';
  row.exception = { ledger: '4so', kind: 'outside-uae', why: 'x' };
  assert.match(fileProblems('website', d).join('\n'), /4tk exc/);
});

test('planted 4ti: other rows are not taken for apps', () => {
  assert.equal(isAssistantApp({ capability: 'library of 1000 kits' }),
    false);
  assert.equal(isAssistantApp({ capability: 'ChatGPT app' }), true);
  assert.equal(isAssistantApp({ aspect: 'work' }), false);
});

test('docs/plan/rival-gaps.md is the generated index', () => {
  const f = new URL('../docs/plan/rival-gaps.md', import.meta.url);
  assert.equal(fs.readFileSync(f, 'utf8'), indexText());
});

test('4ue: the four owner exceptions pass, on those ids only', () => {
  const ids = ['website.wix.cap43', 'website.lovable.cap23',
    'website.wix.cap46', 'website.figma.cap31'];
  const d = readGaps('website');
  for (const id of ids) {
    const r = d.rows.find((x) => x.id === id);
    assert.equal(r.status, 'exception', id);
    assert.equal(r.exception.ledger, '4ue', id);
  }
  assert.deepEqual(fileProblems('website', d), []);
});

test('planted 4ue: the ground on any other row is refused', () => {
  const d = clone(readGaps('website'));
  const row = d.rows.find((r) => r.id === 'website.figma.work');
  row.status = 'exception';
  row.exception = { ledger: '4ue', kind: 'owner-exception', why: 'x' };
  const p = fileProblems('website', d).join('\n');
  assert.match(p, /4ue covers only/);
});

test('planted 4ue: a wrong kind on a listed id is refused', () => {
  const d = clone(readGaps('website'));
  const row = d.rows.find((r) => r.id === 'website.wix.cap46');
  row.exception.kind = 'outside-uae';
  assert.match(fileProblems('website', d).join('\n'), /names 4so/);
});

test('4wb: a self-serve exception passes, another kind is refused', () => {
  const d = clone(readGaps('logo'));
  const row = d.rows.find((r) => r.id === 'logo.looka.com.experience');
  assert.equal(row.exception.ledger, '4wb');
  assert.equal(row.exception.kind, 'self-serve');
  assert.deepEqual(fileProblems('logo', d), []);
  row.exception.kind = 'templates';
  assert.match(fileProblems('logo', d).join('\n'),
    /4tk, 4ue, 4wb, 4wd, 4wy or 4wz/);
});

test('4wd: app-edits and studio-meetings pass, others are refused', () => {
  const d = clone(readGaps('logo'));
  const kinds = { 'logo.blinq.me.after-sale': 'app-edits',
    'logo.hihello.com.after-sale': 'app-edits',
    'logo.skyne.com.experience': 'studio-meetings',
    'logo.aimstyle.com.after-sale': 'studio-meetings' };
  for (const [id, kind] of Object.entries(kinds)) {
    const r = d.rows.find((x) => x.id === id);
    assert.equal(r.exception.ledger, '4wd', id);
    assert.equal(r.exception.kind, kind, id);
  }
  assert.deepEqual(fileProblems('logo', d), []);
  d.rows.find((x) => x.id === 'logo.blinq.me.after-sale')
    .exception.kind = 'self-serve';
  assert.match(fileProblems('logo', d).join('\n'),
    /4tk, 4ue, 4wb, 4wd, 4wy or 4wz/);
});

test('4wy: logo-scope passes in the logo service only, with 4wy', () => {
  const d = clone(readGaps('logo'));
  const ids = d.rows.filter((r) => r.exception?.ledger === '4wy')
    .map((r) => r.id);
  assert.ok(ids.includes('logo.blinq.me.work'));
  assert.deepEqual(fileProblems('logo', d), []);
  const r = d.rows.find((x) => x.id === 'logo.blinq.me.work');
  r.exception.ledger = '4wd'; // same kind, another ledger
  assert.match(fileProblems('logo', d).join('\n'),
    /4tk, 4ue, 4wb, 4wd, 4wy or 4wz/);
  r.exception.ledger = '4wy'; r.exception.kind = 'self-serve';
  assert.match(fileProblems('logo', d).join('\n'), /4wy/);
  const w = clone(readGaps('website'));
  const row = w.rows.find((x) => x.exception);
  row.exception = { ledger: '4wy', kind: 'logo-scope', why: 'x' };
  assert.match(fileProblems('website', w).join('\n'),
    /4wy covers the logo service only/);
});

test('4wz: human-calls passes in social-campaigns only, with 4wz', () => {
  const d = clone(readGaps('social-campaigns'));
  const rows = d.rows.filter((r) => r.exception?.ledger === '4wz');
  assert.equal(rows.length, 14);
  assert.ok(rows.every((r) => r.id.endsWith('.after-sale')));
  assert.deepEqual(fileProblems('social-campaigns', d), []);
  const r = rows[0];
  r.exception.ledger = '4wd'; // same kind, another ledger
  assert.match(fileProblems('social-campaigns', d).join('\n'),
    /4wd, 4wy or 4wz/);
  r.exception.ledger = '4wz'; r.exception.kind = 'logo-scope';
  assert.match(fileProblems('social-campaigns', d).join('\n'), /4wz/);
  r.exception.kind = 'human-calls'; r.exception.why = '';
  assert.match(fileProblems('social-campaigns', d).join('\n'), /why/);
  const w = clone(readGaps('website'));
  const row = w.rows.find((x) => x.exception);
  row.exception = { ledger: '4wz', kind: 'human-calls', why: 'x' };
  assert.match(fileProblems('website', w).join('\n'),
    /4wz covers the social-campaigns service only/);
});
