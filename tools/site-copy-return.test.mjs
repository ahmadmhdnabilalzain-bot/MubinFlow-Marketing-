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
import { headlineFaults } from './lib/site-headline.mjs';
import { FACTS, ORDER, ctxOf, valid } from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ret-'));
const POINT = { id: 'p1', by: 'gulf-reader', kind: 'blocking',
  state: 'open', text: 'Contact: say "welcome" in the first line.' };
const ADDED = 'أهلاً بكم.';

const first = async () => (await websiteCopy(ORDER, FACTS,
  ctxOf(tmp()))).document;
const returned = (doc) => ({ body: doc.body,
  envelope: { ...doc.envelope, ledger: [POINT] } });

/** A writer that routes p1 to the contact page and changes one line. */
function seats(route = ['/contact']) {
  const seen = { calls: [], gated: [], tasks: {} };
  const answer = { 'route-v2': () => ({ routes: [{ point: 'p1',
    parts: route, why: 'The client must say it.' }] }),
  'revise-contact-v2': (task) => {
    const a = JSON.parse(task.split('[PREVIOUS]\n')[1]
      .split('\n[END PREVIOUS]')[0]);
    return { ...a, arabic: a.arabic.replace('كعك', `${ADDED} كعك`) };
  },
  'gloss-v2': (task) => ({ glosses: JSON.parse(task.slice(
    task.lastIndexOf('[{'))).map(({ key }) =>
    ({ key, gloss: 'Welcome. Cakes.' })) }) };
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
  assert.deepEqual(s.seen.calls, ['route-v2', 'revise-contact-v2',
    'gloss-v2']);
  assert.match(s.seen.tasks['revise-contact-v2'], /say "welcome"/);
  assert.equal(s.seen.gated.length, 1);
  assert.match(s.seen.gated[0], /^contact\.arabic-/);
  const at = (doc, p) => doc.body.pages.find((x) => x.path === p);
  assert.deepEqual(at(v2, '/'), at(v1, '/'));
  assert.match(at(v2, '/contact').arabic, /أهلاً بكم/);
  assert.equal(at(v2, '/contact').gloss, 'Welcome. Cakes.');
  assert.deepEqual(v2.body.contactForm, v1.body.contactForm);
  valid('website-copy', v2);
});

test('a point no part can answer is told, and nothing is written',
  async () => {
    const v1 = await first();
    const s = seats(['none']);
    const v2 = (await returnedCopy(ORDER, FACTS, returned(v1), s)).document;
    assert.deepEqual(s.seen.calls, ['route-v2']);
    assert.deepEqual(v2.body.pages, v1.body.pages);
    assert.ok(v2.envelope.openItems.some((o) =>
      /Not changed for p1: The client must say it/.test(o.item)));
  });

test('a direction mark is not a word of the headline', () => {
  const h = 'MubinFlow يرتب تسويقكم';
  assert.deepEqual(headlineFaults(h, `# ‏${h}`), []);
});
