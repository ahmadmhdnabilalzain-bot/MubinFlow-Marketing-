// 4fs: the app's shape, as the owner set it: the client signs in by
// email and a code (no password), the prospect talks to one agent (a
// chat, not a drag-and-drop form), the client pays first, the owner has
// a dashboard of orders and figures, and nothing refunds.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const WEB = 'apps/web/src/app';

export const passwordFields = (src) =>
  (src.match(/type=["']password["']|name=["']pass(word)?["']/g) || []);
export const dropZones = (src) =>
  (src.match(/onDrop|dropzone|draggable|react-dropzone/gi) || []);
export const refundMethods = (src) =>
  (src.match(/^\s*(async\s+)?refund\w*\s*[(:<]/gm) || []);

const FILES = ['sign-up/page.tsx', 'sign-up/actions.ts',
  'sign-in/actions.ts'];
test('4fs: sign-in and sign-up take an email and a code, no password',
  () => {
    for (const f of FILES) {
      assert.deepEqual(passwordFields(read(`${WEB}/${f}`)), [], f);
    }
    assert.match(read(`${WEB}/sign-up/page.tsx`), /one-time-code/);
    assert.match(read(`${WEB}/sign-up/page.tsx`), /type="email"/);
    assert.equal(passwordFields('<Input type="password" />').length, 1);
  });

test('4fs: the prospect talks to one agent in a chat, not a form', () => {
  const page = read(`${WEB}/client/chat/page.tsx`);
  assert.match(page, /sendChat/);
  assert.match(page, /uploadChat/);
  assert.match(page, /data-testid="chat-turns"/);
  assert.deepEqual(dropZones(page), []);
  assert.equal(dropZones('<div onDrop={x} />').length, 1);
});

test('4fs: the client pays first, by the card, before the client area',
  () => {
    assert.match(read(`${WEB}/sign-up/actions.ts`),
      /redirect\(`\/checkout\//);
    assert.ok(fs.existsSync(`${WEB}/checkout`));
    assert.ok(fs.existsSync('packages/pay-stripe/package.json'));
  });

test('4fs: the owner has orders, costs, figures and health pages', () => {
  for (const d of ['orders', 'costs', 'standing', 'health', 'changes']) {
    assert.ok(fs.existsSync(`${WEB}/operator/${d}/page.tsx`), d);
  }
  assert.ok(fs.existsSync(`${WEB}/client/figures/page.tsx`));
  assert.ok(fs.existsSync(`${WEB}/invoices`));
});

test('4fs: no payment port has a refund, and a taken amount stays', () => {
  const port = read('packages/marketing/src/marketing/ports/payments.ts');
  assert.deepEqual(refundMethods(port), []);
  assert.match(port, /no refund and no credit/i);
  assert.equal(refundMethods('  refund(id: string): Promise<void>;')
    .length, 1);
});
