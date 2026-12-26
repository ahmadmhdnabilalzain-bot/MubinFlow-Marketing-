// A returned website copy starts from the version before: the points
// reach the writer, only what they name is called and gated again, the
// gloss follows the final Arabic, and nothing else changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { returnedCopy } from './lib/site-copy-return.mjs';
import { CODE_MADE, ROUTE_RULES } from './lib/site-copy-points.mjs';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { headlineFaults } from './lib/site-headline.mjs';
import { ARABIC_SETTLED, FACTS, ORDER, ctxOf, valid }
  from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ret-'));
const POINT = { id: 'p1', by: 'gulf-reader', kind: 'blocking',
  state: 'open', text: 'Contact: say "welcome" in the first line.' };
const ADDED = 'أهلًا بكم.';

const first = async () => (await websiteCopy(ORDER, FACTS,
  ctxOf(tmp()))).document;
const returned = (doc) => ({ body: doc.body,
  envelope: { ...doc.envelope, ledger: [POINT] } });

/** A writer that routes p1 to the contact page and changes one line. */
function seats(route = ['/contact']) {
  const seen = { calls: [], gated: [], tasks: {} };
  // no exact correction here: every point asks for new writing
  const answer = { 'edits-v2': (task) => ({ write: [...task.split(
    '[END POINTS]')[0].matchAll(/^- ([^:\n]+):/gm)].map((m) =>
    ({ point: m[1], why: 'new writing' })) }),
  'route-v2': () => ({ routes: [{ point: 'p1',
    parts: route, why: 'The client must say it.' }] }),
  'revise-contact-v2': (task) => {
    const a = JSON.parse(task.split('[PREVIOUS]\n')[1]
      .split('\n[END PREVIOUS]')[0]);
    return { ...a, arabic: a.arabic.replace('كعك', `${ADDED} كعك`) };
  },
  'gloss-v2': (task) => ({ glosses: JSON.parse(task.slice(
    task.lastIndexOf('[{'))).map(({ key }) =>
    ({ key, gloss: 'Welcome. Cakes.' })) }),
  'arabic-talk-confirm': () => JSON.parse(ARABIC_SETTLED) };
  return { seen, cacheDir: tmp(), seat: async ({ step, task }) => {
    seen.calls.push(step);
    seen.tasks[step] = task;
    return JSON.stringify(answer[step](task));
  }, pageGate: async (lines) => {
    seen.gated.push(...lines.map((l) => l.id));
    return { approved: true, lines };
  } };
}

test('only the page a point names is written and gated', async () => {
  const v1 = await first();
  const s = seats();
  const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), s)).document;
  assert.deepEqual(s.seen.calls, ['edits-v2', 'route-v2',
    'revise-contact-v2', 'gloss-v2', 'arabic-talk-confirm']);
  assert.match(s.seen.tasks['revise-contact-v2'], /say "welcome"/);
  assert.equal(s.seen.gated.length, 1);
  assert.match(s.seen.gated[0], /^contact\.arabic-/);
  const at = (doc, p) => doc.body.pages.find((x) => x.path === p);
  assert.deepEqual(at(v2, '/'), at(v1, '/'));
  assert.match(at(v2, '/contact').text.ar.body, /أهلًا بكم/);
  assert.equal(at(v2, '/contact').gloss, 'Welcome. Cakes.');
  assert.deepEqual(v2.body.contactForm, v1.body.contactForm);
  valid('website-copy', v2);
});

test('a point no part can answer is told, and nothing is written',
  async () => {
    const v1 = await first();
    const s = seats(['none']);
    const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), s)).document;
    assert.deepEqual(s.seen.calls, ['edits-v2', 'route-v2']);
    assert.deepEqual(v2.body.pages, v1.body.pages);
    assert.ok(v2.envelope.openItems.some((o) =>
      /Not changed for p1: The client must say it/.test(o.item)));
  });

test('a direction mark is not a word of the headline', () => {
  const h = 'MubinFlow يرتب تسويقكم';
  assert.deepEqual(headlineFaults(h, `# ‏${h}`), []);
});

const second = { ...POINT, id: 'p2', text: 'Contact: shorten it.' };
const notChanged = (doc, id) => doc.envelope.openItems
  .find((o) => o.item.startsWith(`Not changed for ${id}:`));

/** `seats`, with some answers replaced. */
function planted(over, route = ['/contact']) {
  const s = seats(route);
  const base = s.seat;
  s.seat = async (spec) => (over[spec.step]
    ? JSON.stringify(over[spec.step](spec.task, s.seen))
    : base(spec));
  return s;
}
const asWas = (task) => JSON.parse(task.split('[PREVIOUS]\n')[1]
  .split('\n[END PREVIOUS]')[0]);

test('two points on one page reach one writer call', async () => {
  const v1 = await first();
  const routes = ['p1', 'p2'].map((point) =>
    ({ point, parts: ['/contact'] }));
  const s = planted({ 'route-v2': () => ({ routes }) });
  const before = returned(v1);
  before.envelope.ledger = [POINT, second];
  await returnedCopy(ORDER, FACTS, before, s);
  assert.match(s.seen.tasks['revise-contact-v2'], /p1: .*\n- p2: /);
});

test('a point the writer ignores is told as not changed', async () => {
  const v1 = await first();
  const s = planted({ 'revise-contact-v2': asWas });
  const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), s)).document;
  assert.ok(notChanged(v2, 'p1'), JSON.stringify(v2.envelope.openItems));
});

test('a part nothing rewrites is no place for a point', async () => {
  const v1 = await first();
  for (const part of ['footerLines', '/no-such-page']) {
    const same = () => ({ routes: [{ point: 'p1', parts: [part] }] });
    const s = planted({ 'route-v2': same, 'route-v2-repair-1': same,
      'route-v2-repair-2': same });
    await assert.rejects(returnedCopy(ORDER, FACTS, returned(v1), s),
      /route-v2: still wrong.*not listed/);
  }
});

test('every part the router is told to name is a part it may name', () => {
  // the paid run of 22 December: told to name "legalChanges", then refused
  const told = [...ROUTE_RULES.matchAll(/"([a-z]+[A-Z][A-Za-z]*)"/g)]
    .map((m) => m[1]);
  assert.deepEqual(told.sort(), [...CODE_MADE].sort());
});

test('a point on a part code makes is taken, and told if unchanged',
  async () => {
    const v1 = await first();
    for (const part of CODE_MADE) {
      const s = planted({ 'route-v2': () =>
        ({ routes: [{ point: 'p1', parts: [part] }] }) });
      const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), s))
        .document;
      const same = JSON.stringify(v2.body[part])
        === JSON.stringify(v1.body[part]);
      assert.equal(Boolean(notChanged(v2, 'p1')), same, part);
    }
  });

test('a run that dies halfway pays only for what is left', async () => {
  const v1 = await first();
  const s = planted({ 'gloss-v2': () => { throw new Error('died'); } });
  await assert.rejects(returnedCopy(ORDER, FACTS, returned(v1), s), /died/);
  const again = seats();
  again.cacheDir = s.cacheDir;
  const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), again))
    .document;
  assert.deepEqual(again.seen.calls, ['gloss-v2', 'arabic-talk-confirm']);
  assert.deepEqual(again.seen.gated, []);
  const whole = (await returnedCopy(ORDER, FACTS, returned(v1), seats()))
    .document;
  assert.deepEqual(v2.body, whole.body);
});

test('a name fault quotes its sentence and says what to write', () => {
  // the paid run of 22 December: told the rule and not the place, the
  // writer repaired twice and missed it
  const [f] = copyFaults({ arabic: 'سطر سليم.\nالموقع من MubinFlow.' },
    { ...FACTS, ownBrand: true });
  assert.match(f.fault, /الموقع من MubinFlow/);
  assert.match(f.fault, /name the full product/);
  // a client's copy is never held to our brand term
  assert.deepEqual(copyFaults({ english: 'Built by MubinFlow.' }, FACTS)
    .filter((x) => /MubinFlow - /.test(x.fault)), []);
});
