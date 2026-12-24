// LEDGER 4uf: no email marketing, ever. The email-and-messaging service
// stays off, the campaign sender (connect-email) is wired to no order
// kind or runner step, and the outbox sends only to an order's own
// contact. Planted faults prove each check can fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadFiles, outboxProblems, servicesProblems,
  wiringProblems } from './lib/no-email-marketing.mjs';

const services = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/services.json'), 'utf8'));
const files = loadFiles();
const clone = (x) => JSON.parse(JSON.stringify(x));
const MAIL = 'packages/host-prod/src/runner-mail.ts';

test('email-and-messaging is unavailable and no email artefact is offered',
  () => { assert.deepEqual(servicesProblems(services), []); });

test('the campaign sender is wired to no order kind or runner step', () => {
  assert.deepEqual(wiringProblems(files), []);
  assert.ok(Object.keys(files).length > 100, 'the scan reads the source');
});

test('the outbox sends only to the order\'s own contact', () => {
  assert.deepEqual(outboxProblems(files), []);
});

test('planted: the service is switched on', () => {
  const s = clone(services);
  s.services.find((x) => x.id === 'email-and-messaging').available = true;
  assert.equal(servicesProblems(s).length >= 1, true);
});

test('planted: an available service offers an email campaign', () => {
  const s = clone(services);
  s.services.find((x) => x.id === 'website').artifacts.push(
    'email-campaign');
  assert.match(servicesProblems(s).join(), /offers an email artefact/);
});

test('planted: a runner step imports the campaign sender', () => {
  const f = { ...files, 'packages/host-prod/src/runner-steps.ts':
    `${files['packages/host-prod/src/runner-steps.ts']}\n`
    + 'import { createEmailConnector } from '
    + '"@payroll/marketing-connect-email";' };
  assert.match(wiringProblems(f).join(), /runner-steps.ts: wires/);
});

test('planted: an order kind reads the vendor\'s email sender', () => {
  const f = { ...files, 'packages/worker-service/src/new-kind.ts':
    'export const x = (h) => h.vendors.email.send(1);' };
  assert.match(wiringProblems(f).join(), /new-kind.ts: wires/);
});

test('planted: a step that is a campaign or a newsletter', () => {
  const f = { ...files, 'packages/host-prod/src/runner-steps.ts':
    `${files['packages/host-prod/src/runner-steps.ts']}\n`
    + '{ id: "newsletter-blast", everyMs: 1 }' };
  assert.match(wiringProblems(f).join(), /campaign, newsletter or bulk/);
});

test('planted: the sender mails a list, not one address', () => {
  const f = { ...files, [MAIL]: files[MAIL].replace('to: row.to',
    'to: row.to, bcc: everyone') };
  assert.match(outboxProblems(f).join(), /list of recipients/);
});

test('planted: the sender stops using the row\'s own address', () => {
  const f = { ...files, [MAIL]: files[MAIL].replace('to: row.to',
    'to: "list@x.example"') };
  assert.match(outboxProblems(f).join(), /row's own address/);
});

test('planted: a message may name many addresses', () => {
  const p = 'packages/host-prod/src/mail-transport.ts';
  const f = { ...files, [p]: files[p].replace('to: string;',
    'to: string[];') };
  assert.match(outboxProblems(f).join(), /one address/);
});

test('planted: another file writes the outbox', () => {
  const f = { ...files, 'packages/host-prod/src/stray.ts':
    'db.query("insert into host_kv values (\'outbox\', 1)")' };
  assert.match(outboxProblems(f).join(), /stray.ts/);
});

test('planted: a website enquiry goes to another address', () => {
  const p = 'packages/host-prod/src/form-receiver.ts';
  const f = { ...files, [p]: files[p].replace('to: note.to',
    'to: input.to') };
  assert.match(outboxProblems(f).join(), /form-receiver.ts/);
});

test('planted: a message goes to someone else than its named address '
  + 'or the client', () => {
  const p = 'packages/marketing/src/marketing/services/client-send.ts';
  const f = { ...files, [p]: files[p].replace('const addr = m.to ?? to;',
    'const addr = anyone();') };
  assert.match(outboxProblems(f).join(), /client-send.ts/);
});

test('4uf: no product screen, artefact or release is a list send', () => {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f),
    'utf8'));
  const flows = ['approved-message-flow'];
  const standing = Object.values(read('org/product.json').screens)
    .flatMap((s) => [...(s.standing ?? []),
      ...(s.grants ?? []).map((g) => g.standing)]);
  assert.deepEqual(standing.filter((x) => flows.includes(x)), []);
  const art = read('org/artifacts.json').artifacts
    .find((a) => a.id === 'email-campaign');
  assert.equal(art.inProduct, false);
});

test('4uf: no policy class or standing release sends to a list', () => {
  const gone = new RegExp('^(send-in-approved-flow|send-one-off-campaign|'
    + 'go-live-flow|send-above-release-gate|restart-sends-or-flows|'
    + 'use-new-segment-for-send|approved-message-flow|'
    + 'write-copy-inside-approved-flow)$');
  const texts = ['org/release-policy', 'org/lifecycle'].flatMap((d) =>
    fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.json'))
      .map((f) => `${d}/${f}`));
  texts.push(...['policy', 'lifecycle', 'product-class-payloads']
    .map((n) => `packages/contract/src/marketing-${n}.ts`));
  const found = texts.flatMap((f) =>
    [...fs.readFileSync(path.join(ROOT, f), 'utf8')
      .matchAll(/"([a-z-]+)"/g)].filter((m) => gone.test(m[1]))
      .map((m) => `${f}: ${m[1]}`));
  assert.deepEqual(found, []);
});
