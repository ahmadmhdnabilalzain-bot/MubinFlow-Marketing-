process.env.MF_USAGE_SERVICE ??= 'website';
// The family brief and the rework in the flow (LEDGER 4ih, 4lc): the
// council's input carries the strategist's statements, the family the
// brief's product lines name, the screens of each product and, on a
// rework, the old copy; and a council that does not know the family is
// refused before any member is asked. Nothing is paid here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  councilCommand, councilInput, oldCopyLines,
} from './lib/visual-flow-council.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'council-family-'));
const put = (name, body) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, typeof body === 'string' ? body
    : JSON.stringify(body));
  return f;
};
const LINES = ['MubinFlow - Marketing (live)',
  'MubinFlow - Insurance Brokers (live)', 'MubinFlow - Legal (coming soon)'];
const BRIEF = (extra = '') => `# Stand-in\n\nsnapshot: ${JSON.stringify({
  serviceLines: LINES })}\n\nbusinessGoal: {"quote":"Be capable."}\n\n${extra}`;
const READ = (s1) => [s1, 'S2 BUYER, MubinFlow - Marketing: owners.',
  'S3 BUYER, MubinFlow - Insurance Brokers: brokers.', 'S4 four.',
  'S5 five.', 'S6 six.'].map((t, i) => (i === 0 ? t : t))
  .join('\n\n');
const S1_OK = 'S1 FAMILY: MubinFlow - Marketing and MubinFlow - Insurance '
  + 'Brokers are live; MubinFlow - Legal is coming soon.';
const SCREENS = { screens: ['home', 'plan', 'quotes', 'renewals'],
  screenOf: { home: 'mubinflow-marketing', plan: 'mubinflow-marketing',
    quotes: 'mubinflow-insurance-brokers',
    renewals: 'mubinflow-insurance-brokers' } };

function order(brief, read, over = {}) {
  return { intake: { kind: 'stand-in', file: put('brief.md', brief) },
    brand: { kind: 'existing', logo: { file: 'l.svg', from: 'current-site' },
      colours: [{ hex: '10151C', from: 'current-site' }], fonts: [],
      tone: [], confirmedByClient: true },
    businessRead: { file: put('read.md', read), version: 1 },
    scenario: 'new', ownSite: true, records: [], ...over };
}
const opts = (more = {}) => ({ screens: put('screens.json', SCREENS),
  'old-copy': put('old.md', 'You approve every piece before it is used.'),
  ...more });

test('the input carries the strategist statements and the family',
  async () => {
    const i = await councilInput(order(BRIEF(), READ(S1_OK)), opts());
    assert.equal(i.statements.length, 6);
    assert.match(i.statements[0].text, /^S1 FAMILY/);
    assert.deepEqual(i.family.products.map((p) => p.live),
      [true, true, false]);
    assert.equal(i.family.screenOf.quotes, 'mubinflow-insurance-brokers');
  });

test('a brief with services, not products, is no family', async () => {
  const brief = '# Stand-in\n\nsnapshot: {"serviceLines":["Website",'
    + '"Logo"]}\n\nx: y and more words';
  const i = await councilInput(order(brief, ''), opts());
  assert.equal(i.family, undefined);
});

test('a rework drops the current website sections and the study',
  async () => {
    const brief = BRIEF('current website, looked: [{"what":"old page"}]');
    const i = await councilInput(order(brief, READ(S1_OK)), opts());
    assert.doesNotMatch(i.brief, /current website/);
    assert.equal(i.websiteStudy, undefined);
    assert.ok(i.rework.oldCopy.some((l) => /approve every piece/.test(l)));
  });

test('an upgrade keeps them and sets no rework', async () => {
  const brief = BRIEF('current website, looked: [{"what":"old page"}]');
  const i = await councilInput(order(brief, READ(S1_OK),
    { scenario: 'upgrade', ownSite: false }), opts());
  assert.match(i.brief, /current website/);
  assert.equal(i.rework, undefined);
});

const trap = { id: 'x', vendor: 'v', model: 'm', async ask() {
  throw new Error('a member was asked'); } };
const deps = (o) => ({ read: () => o, write() {}, needsOf: () => ({}),
  refusals: () => [], members: [trap, { ...trap, id: 'y', vendor: 'w' },
    { ...trap, id: 'z' }] });
async function refusedBy(o, more) {
  const lines = [];
  const log = console.log;
  console.log = (m) => lines.push(m);
  process.exitCode = 0;
  try { await councilCommand('o.json', opts(more), deps(o)); } finally {
    console.log = log;
  }
  const code = process.exitCode;
  process.exitCode = 0;
  return { lines, code };
}

test('S1 that names one product is refused before any member sits',
  async () => {
    const o = order(BRIEF(), READ('S1 WHAT: MubinFlow - Marketing is a '
      + 'marketing service.'));
    const r = await refusedBy(o);
    assert.equal(r.code, 1);
    assert.match(r.lines.join('\n'), /S1 names MubinFlow - Marketing while/);
  });

test('a family brief with a live product without screens is refused',
  async () => {
    const o = order(BRIEF(), READ(S1_OK));
    const bare = put('bare.json', { screens: ['home', 'plan'],
      screenOf: { home: 'mubinflow-marketing',
        plan: 'mubinflow-marketing' } });
    const r = await refusedBy(o, { screens: bare });
    assert.match(r.lines.join('\n'), /Insurance Brokers has no screens/);
  });

test('a statement that quotes the old site is refused on a rework',
  async () => {
    const o = order(BRIEF(), READ(S1_OK).replace('S4 four.', 'S4 Owners '
      + 'like that you approve every piece before it is used.'));
    const r = await refusedBy(o);
    assert.match(r.lines.join('\n'), /S4 quotes the current site's copy/);
  });

test('a rework with no old copy named is refused', async () => {
  const r = await refusedBy(order(BRIEF(), READ(S1_OK)),
    { 'old-copy': undefined });
  assert.match(r.lines.join('\n'), /a rework needs the current site's copy/);
});

test('old copy is read from a script or a document as sentences', () => {
  const js = 'export default { a: ["Hello there, you approve every ", '
    + '"piece before it is used. Short."], ' + 'b: ["x", "y"], c: ["1","2",'
    + '"3","4","5","6","7","8","9","10","11","12","13","14","15","16","17",'
    + '"18","19","20"] };';
  assert.ok(oldCopyLines(js).some((l) => /approve every piece before/
    .test(l)));
  assert.ok(oldCopyLines('One two three four five.\nTwo.')
    .includes('One two three four five.'));
});
