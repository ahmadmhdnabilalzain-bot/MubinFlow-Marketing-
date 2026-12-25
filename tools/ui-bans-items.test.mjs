process.env.MF_USAGE_SERVICE ??= 'website';
// The 200 items, the judge criteria and the prompt coverage (4sh, 4se D).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { assemble as assembleRaw, REPO } from './lib/model-door.mjs';
// every call names a service (4tz); the website carries every module
const assemble = (r, root, o) => assembleRaw(r, root,
  { service: 'website', ...o });
import { open } from './lib/knowledge-pool.mjs';
import { build, OUT } from './gen-ui-bans-judge.mjs';
import {
  allItems, GATES, GATE_BY_ID, GENERATED_QUESTION, judgeCriteria,
} from './lib/ui-bans.mjs';

const items = allItems();
const b3 = items.filter((i) => i.id.startsWith('b3-'));

test('the rules module carries all 200 items, in order', () => {
  assert.equal(b3.length, 200);
  b3.forEach((i, k) => {
    assert.equal(i.n, k + 1);
    assert.ok(i.text.length > 15, `item ${i.n} has no text`);
    // withdrawn by the owner (5bb): pure black
    assert.ok(['code', 'judge', 'withdrawn'].includes(i.enforced));
    assert.equal(i.enforced === 'withdrawn', [23, 44].includes(i.n));
  });
  assert.match(b3[0].text, /Card Soup/);
  assert.match(b3[199].text, /good enough for an MVP/);
});

test('an item is code only when a real gate carries it', () => {
  for (const i of items) {
    if (i.enforced === 'code') {
      assert.ok(i.gates.length > 0);
      for (const g of i.gates) assert.ok(GATE_BY_ID.has(g), g);
    } else assert.deepEqual(i.gates, []);
  }
  assert.ok(b3.filter((i) => i.enforced === 'code').length >= 40);
});

test('every gate names items or a part-2 bullet it carries', () => {
  const part2 = new Set(items.flatMap((i) => i.gates));
  for (const g of GATES) {
    assert.ok((g.items ?? []).length > 0 || part2.has(g.id)
      || g.ledger.startsWith('4s'), g.id);
  }
});

test('part 2 B, C and E are in the module too', () => {
  const b2 = items.filter((i) => i.id.startsWith('b2-'));
  assert.ok(b2.length >= 35);
  assert.ok(b2.some((i) => /handshakes/.test(i.text)));
  assert.ok(b2.some((i) => /Hand-coded inline SVG/.test(i.text)
    && i.enforced === 'code'));
});

test('judges carry every item code cannot see, and the question', () => {
  const kinds = ['picture', 'visual', 'copy', 'flow'];
  const judged = kinds.flatMap((k) => judgeCriteria(k).items);
  const rest = items.filter((i) => i.enforced === 'judge');
  assert.equal(judged.length, rest.length);
  assert.match(judgeCriteria('picture').question, /guess this was generated/);
  assert.match(GENERATED_QUESTION, /A yes fails/);
});

test('the judge document is current', () => {
  assert.equal(fs.readFileSync(`${REPO}/${OUT}`, 'utf8'), build());
});

const missing = (t) => b3.filter((i) => !t.includes(i.text.slice(0, 40)))
  .map((i) => i.id);

test('prompt coverage: every agent carries every standard and item', () => {
  const agents = fs.readdirSync(`${REPO}/agents`);
  const chart = JSON.parse(fs.readFileSync(`${REPO}/org/org.json`, 'utf8'))
    .agents.map((r) => r.id);
  assert.deepEqual([...agents].sort(), chart.sort());
  for (const a of agents) {
    const t = assemble(a).text;
    assert.match(t, /Banned UI, UX and visual patterns/, a);
    assert.match(t, /Banned patterns, part 2/, a);
    assert.match(t, /The 200 banned patterns/, a);
    assert.deepEqual(missing(t), [], a);
  }
});

test('the judge criteria sit in review-bar, which judge seats open', () => {
  const j = open('website', 'review-bar', { text: 'all' }).files
    .find((f) => f.path === 'docs/standards/ui-bans-judge.md');
  assert.match(j.text, /Judge criteria for the banned patterns/);
  assert.ok(j.text.includes(GENERATED_QUESTION));
});

test('planted: a prompt that lost an item is named', () => {
  const t = assemble('copywriter').text.replaceAll(b3[11].text.slice(0, 40),
    'x');
  assert.deepEqual(missing(t), ['b3-012']);
});

import { cdTask } from './lib/cd-judge.mjs';
import { buildPacket } from './app-judge/packet.mjs';
import { judgeText } from './lib/ui-bans.mjs';

test('the cd judge task carries the ban criteria and the question', () => {
  const piece = { headline: 'h', ctas: [], copy: [] };
  const brief = { business: 'b', facts: [], results: [] };
  const t = cdTask({ kind: 'post', lang: 'en', piece, brief,
    aspects: ['concept'] });
  assert.ok(t.includes(GENERATED_QUESTION));
  assert.match(t, /b3-001 /);
  assert.match(judgeText(['picture']), /b3-064/);
});

test('the app judge packet rubric carries the visual criteria', () => {
  const src = fs.readFileSync(`${REPO}/tools/app-judge/packet.mjs`, 'utf8');
  assert.match(src, /judgeText\(\['visual', 'flow'\]\)/);
  assert.equal(typeof buildPacket, 'function');
});

test('referenced standards: unique ids, group headings are not items', () => {
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  const n = (tag) => items.filter((i) => i.id.startsWith(`${tag}-`)).length;
  if (fs.existsSync(`${REPO}/docs/standards/logo-bans.md`)) {
    assert.equal(n('logo'), 150);
  }
  if (fs.existsSync(`${REPO}/docs/standards/card-bans.md`)) {
    assert.equal(n('card'), 100);
  }
});
