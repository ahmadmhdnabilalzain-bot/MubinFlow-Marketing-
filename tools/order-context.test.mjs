// The shared order context (LEDGER 4px, 4ol, 4py): every agent call on
// an order gets the same context, the judge's input carries what the
// maker's does, and what a client says is registered in the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { benchTask } from './lib/concept-bench.mjs';
import { conceptGateFaults } from './lib/concept-gates.mjs';
import { changeListFaults, changeListOf } from './lib/change-list.mjs';
import { contextParts, orderAsk, orderContext, orderContextProblems }
  from './lib/order-context.mjs';
import {
  makerShared, reviewContext, reviewTask,
} from './lib/make-concept.mjs';
import { NOT_ON_AN_ORDER, ORDER_CALL_SITES } from './lib/order-call-sites.mjs';
import { signedIntakeProblems } from './lib/intake-gate.mjs';
import { amendProblems } from './lib/visual-flow-amend.mjs';
import { councilInput } from './lib/visual-flow-council.mjs';
import { withContext } from './floor-gate.mjs';
import { seatAsk } from './lib/approval-seats.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'order-context-'));
const put = (n, v) => {
  const f = path.join(dir, n);
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};

const CHANGES = [{ kind: 'product', action: 'add', name: 'Alpha Legal',
  status: 'coming' },
{ kind: 'page', action: 'remove', name: 'Old Pricing Page' },
{ kind: 'service', action: 'keep', name: 'Quote Desk' }];

/** An upgrade order on a chat intake with a transcript beside it. */
function order(over = {}, intake = {}) {
  const d = fs.mkdtempSync(path.join(dir, 'o-'));
  const file = path.join(d, 'signed-intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: { Scope: 'Brief X.' },
    deliverables: { list: ['Home page deliverable.'] },
    websiteStudy: { found: 'Study says a blue banner.' }, ...intake }));
  fs.writeFileSync(path.join(d, 'transcript.md'),
    'CLIENT: please keep the Quote Desk.');
  return { intake: { kind: 'chat', file }, scenario: 'upgrade',
    businessRead: { file: put('read.md', 'Read: a broker.'), version: 1 },
    amendments: [{ date: '2026-12-18', by: 'Owner', said: 'Add Alpha.',
      changes: CHANGES }], records: [], ...over };
}

const src = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const FILES = fs.readdirSync(path.join(root, 'tools')).filter((f) =>
  f.endsWith('.mjs') && !f.endsWith('.test.mjs')).map((f) => `tools/${f}`)
  .concat(fs.readdirSync(path.join(root, 'tools/lib')).filter((f) =>
    f.endsWith('.mjs')).map((f) => `tools/lib/${f}`));

test('4px: every file that asks Claude is an order call site that '
  + 'builds its input from the order context, or says why not', () => {
  // a caller of the plain run asks Claude too
  const asks = FILES.filter((f) => /claude-ask|claudeAsk\(|runClaude\(/
    .test(src(f)) || /from ["'][./a-z]*claude-run\.mjs["']/.test(src(f)))
    .filter((f) => f !== 'tools/lib/claude-ask.mjs');
  const known = [...ORDER_CALL_SITES.map((s) => s.file),
    ...NOT_ON_AN_ORDER.map((s) => s.file)];
  for (const f of asks) {
    assert.ok(known.includes(f), `${f} asks Claude but is in neither `
      + 'ORDER_CALL_SITES nor NOT_ON_AN_ORDER (tools/lib/'
      + 'order-call-sites.mjs)');
  }
  for (const s of ORDER_CALL_SITES) {
    assert.ok(src(s.file).includes(s.needle), `${s.file}: no `
      + `${s.needle}: the ${s.call} call leaves the order context out`);
  }
  for (const s of NOT_ON_AN_ORDER) {
    assert.ok(s.why.length > 20, `${s.file}: say why it has no order`);
    assert.ok(fs.existsSync(path.join(root, s.file)), s.file);
  }
});

test('4px: maker, review, bench, floor judge and council packet all '
  + 'carry the one order context', async () => {
  const o = order();
  const ctx = orderContext(o);
  assert.match(ctx, /Home page deliverable/);
  assert.match(ctx, /blue banner/);
  assert.match(ctx, /Read: a broker/);
  assert.match(ctx, /CLIENT: please keep the Quote Desk/);
  const maker = makerShared('S', o, [], 0, 'b.json', 'none');
  const review = reviewTask({}, undefined, undefined, '', ctx);
  const bench = benchTask([{ label: 'A', title: 't', text: 'x' }], ctx);
  let judged = '';
  await withContext(async (r) => { judged = r.task; }, ctx)(
    { task: 'compare' });
  let asked = '';
  await orderAsk(async (r) => { asked = r.task; }, put('o.json', o))(
    { task: 'judge' });
  for (const t of [maker, review, bench, judged, asked]) {
    assert.ok(t.includes(ctx), 'the same block, whole');
  }
});

test('4px: an approval seat call carries the order context (4rd)',
  async () => {
    const o = order();
    let task = '';
    const call = async (r) => {
      task = r.task;
      return { model: 'claude-opus-5-6', text: '{"verdict":"approve"}' };
    };
    const run = (order) => seatAsk({ root, docOf: () => 'doc', call,
      order })({ kind: 'review', seat: 'creative-director',
      artifact: 'A' });
    await run(put('seat-order.json', o));
    assert.ok(task.includes(orderContext(o)));
    await run(undefined);
    assert.ok(!task.includes('Home page deliverable'));
  });

test('4px: the council packet gets the order context, the study '
  + 'hidden on a rework', async () => {
  const brief = '# Stand\n\nsnapshot: {"serviceLines":["A (live)"]}\n';
  const o = { ...order(), intake: { kind: 'stand-in',
    file: put('b.md', brief) }, brand: { kind: 'existing' },
  businessRead: { file: put('r.md', 'S1 one.\n\nS2 two.\n\nS3 three.'
    + '\n\nS4 four.\n\nS5 five.'), version: 1 } };
  const i = await councilInput(o, { screens: put('s.json', { screens: [],
    screenOf: {} }), 'old-copy': put('oc.md', 'Old.') });
  assert.ok(i.orderContext.endsWith(orderContext(o, { rework: false })),
    'the leaders\' standard first, then the order context, whole');
  assert.ok(i.orderContext.includes('Amendment 1'));
  assert.doesNotMatch(contextParts(o, { rework: true }).study,
    /blue banner/);
});

test('4px: a missing part is named, never silently dropped', () => {
  const none = orderContext({ scenario: 'new', records: [] });
  assert.match(none, /Business read: none recorded/);
  assert.match(none, /Onboarding website study: none recorded/);
  assert.match(none, /Change list against the current site: none/);
});

test('4ol: the judge\'s input carries the context the maker\'s does, '
  + 'and only the model differs', () => {
  const o = order();
  const maker = contextParts(o);
  const judge = contextParts(o);
  assert.deepEqual(judge, maker, 'one function builds both');
  const m = makerShared('S', o, [], 0, 'b.json', 'none');
  const j = reviewTask({}, undefined, undefined, '', orderContext(o));
  for (const k of ['brief', 'study', 'talk', 'read', 'changes']) {
    assert.ok(m.includes(maker[k]) && j.includes(judge[k]), k);
  }
  // the review's context is built in one place (am-40): the order
  // context, whole, then the directions and the gates code applied
  assert.ok(reviewContext(o, '').startsWith(orderContext(o)),
    'the review reads the order');
  assert.ok(src('tools/lib/make-concept-run.mjs')
    .includes('reviewContext(order,'), 'the review is given it');
});

test('4py: what the client says is registered: the transcript is in '
  + 'the order context and an amendment keeps their words', () => {
  const o = order();
  assert.match(orderContext(o), /Client said: Add Alpha\./);
  assert.match(orderContext(o), /keep the Quote Desk/);
  assert.deepEqual(orderContextProblems(o), []);
  const lost = order();
  fs.rmSync(path.join(path.dirname(lost.intake.file), 'transcript.md'));
  const had = JSON.parse(fs.readFileSync(lost.intake.file, 'utf8'));
  fs.writeFileSync(lost.intake.file, JSON.stringify({ ...had,
    transcript: undefined }));
  assert.match(orderContextProblems(lost).join(), /transcript/);
  assert.match(amendProblems('', 'Owner', CHANGES).join(), /--said/);
  assert.match(amendProblems('said', '', CHANGES).join(), /--by/);
});

test('4py: an upgrade without a change list is refused; a signed or '
  + 'amended one stands, the latest mark winning', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const bare = order({ amendments: [] });
  const out = conceptGateFaults(m, bare, {}, []);
  assert.match(out.join('\n'), /records no change list/);
  assert.equal(changeListOf(order()).length, 3);
  const again = order({ amendments: [...order().amendments, { date: 'd',
    by: 'O', said: 'keep it', changes: [{ kind: 'page',
      action: 'keep', name: 'old pricing page' }] }] });
  assert.equal(changeListOf(again).find((c) => /pricing/i.test(c.name))
    .action, 'keep');
  const signed = order({ amendments: [] }, { changeList: CHANGES });
  assert.equal(changeListOf(signed, JSON.parse(fs.readFileSync(
    signed.intake.file, 'utf8'))).length, 3);
});

test('4py: concepts and builds are checked against the change list',
  async () => {
    const m = await import('../packages/marketing/src/marketing/index.ts');
    const o = order();
    assert.match(changeListFaults(o, 'Shows the Old Pricing Page.')
      .join(), /removes page "Old Pricing Page"/);
    assert.deepEqual(changeListFaults(o, 'Alpha Legal and Quote Desk.'),
      []);
    assert.match(changeListFaults(o, 'Quote Desk only.', { build: true })
      .join(), /add product "Alpha Legal".*does not carry/);
    assert.match(conceptGateFaults(m, o, { x: 'Old Pricing Page' }, [])
      .join('\n'), /removes page/);
  });

test('4py: a signed intake\'s change list is checked item by item',
  () => {
    const bad = signedIntakeProblems({ artifact: 'client-brief',
      changeList: [{ kind: 'wing', action: 'tear', name: '' }] });
    const text = bad.join('\n');
    assert.match(text, /change 1 names no item/);
    assert.match(text, /kind must be one of/);
    assert.match(text, /action must be one of/);
  });
