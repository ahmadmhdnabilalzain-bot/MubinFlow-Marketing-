// 4fs: the app's shape, as the owner set it: the client signs in by
// email and a code (no password), the prospect talks to one agent (a
// chat, not a drag-and-drop form), nothing refunds, payment is parked
// behind MARKETING_PAYMENTS (4qq), no operator can act on an order
// (4qx, 4qy, 4qz: the operator pages only read, behind their own
// switch, 4qp) and the owner's own view is the read-only dashboard
// of 4ra, which has its own test when it lands.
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
  assert.match(page, /<Thread /);
  assert.match(read('apps/web/src/components/client/thread.tsx'),
    /data-testid="thread"/);
  assert.deepEqual(dropZones(page), []);
  assert.equal(dropZones('<div onDrop={x} />').length, 1);
});

const FLAGS = 'apps/web/src/server/flags.ts';
test('4fs: payment is parked behind MARKETING_PAYMENTS (4qq)', () => {
  const flags = read(FLAGS);
  assert.match(flags, /paymentsOn[^;]*MARKETING_PAYMENTS/s);
  for (const p of ['/checkout', '/invoices', '/api/pay']) {
    assert.match(flags, new RegExp(`under\\(pathname, "${p}"\\)`), p);
  }
  assert.match(flags, /!paymentsOn\(env\) && \(/);
  // the code behind the switch stays in place
  assert.ok(fs.existsSync(`${WEB}/checkout`));
  assert.ok(fs.existsSync('packages/pay-stripe/package.json'));
  assert.match(read('apps/web/tests/flags-off.test.tsx'), /MARKETING_PAYMENTS/);
});

test('4fs: operator pages only read, and sit behind their switch', () => {
  const flags = read(FLAGS);
  assert.match(flags, /operatorUi[^;]*MARKETING_OPERATOR_UI/s);
  assert.match(flags, /under\(pathname, "\/operator"\)/);
  // no action page: change orders and manual prices are gone (4qy)
  assert.ok(!fs.existsSync(`${WEB}/operator/changes`));
  const dir = `${WEB}/operator`;
  const files = fs.readdirSync(dir, { recursive: true })
    .filter((f) => /\.(tsx?|mjs)$/.test(f));
  for (const f of files) {
    assert.doesNotMatch(read(`${dir}/${f}`),
      /["']use server["']|markPaid|liveCheck|confirmLive/, f);
  }
  assert.ok(fs.existsSync(`${WEB}/client/figures/page.tsx`));
});

test('4fs: no payment port has a refund, and a taken amount stays', () => {
  const port = read('packages/marketing/src/marketing/ports/payments.ts');
  assert.deepEqual(refundMethods(port), []);
  assert.match(port, /no refund and no credit/i);
  assert.equal(refundMethods('  refund(id: string): Promise<void>;')
    .length, 1);
});
