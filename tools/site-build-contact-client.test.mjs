// The contact page's own script, run against a stand-in page: a visitor
// whose browser kept the tick, or whose first send was held, can still
// send.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { scriptOf } from './lib/site-build/pages/script.mjs';

// the script as a built page gets it
const code = scriptOf({ key: 'contact' },
  { formKey: 'contact', first: { groups: [] } });

function page(answers, typed = []) {
  const sent = [];
  const on = {};
  const button = { disabled: false };
  const form = { action: '/api/forms/contact', noValidate: false,
    dataset: { form: 'contact', lang: 'en' },
    elements: { product: { options: [], value: '' }, consent: {
      checked: true, addEventListener: () => {} } },
    querySelector: () => button, querySelectorAll: () => [],
    addEventListener: (k, fn) => { on[k] = fn; } };
  vm.runInNewContext(code, { document: { querySelector: () => form },
    location: { search: '' }, URLSearchParams, Date, Math, Object,
    String, Number, performance, AbortController, setTimeout, clearTimeout,
    FormData: class { *[Symbol.iterator]() { yield* typed; } },
    fetch: async (_url, o) => {
      sent.push(Object.fromEntries(o.body));
      if (answers[sent.length - 1] === 'hang') {
        return new Promise((_ok, no) => o.signal?.addEventListener(
          'abort', () => no(new Error('aborted'))));
      }
      if (answers[sent.length - 1] === 'page') {
        return { ok: true, json: async () => { throw new Error('html'); } };
      }
      const [ok, code] = answers[sent.length - 1];
      return { ok, json: async () => ({ ok, code }) };
    } });
  const press = () => on.submit({ preventDefault: () => {} });
  return { sent, press, form, button };
}

test('a send carries how long it took, never a clock time', async () => {
  const p = page([[true]]);
  await p.press();
  assert.match(p.sent[0].filledMs, /^\d+$/);
  assert.equal(p.sent[0].openedAt, undefined);
  assert.equal(p.sent[0].consentAt, undefined);
});

test('after a held send the next one is a new send', async () => {
  const p = page([[false, 'held'], [true]]);
  await p.press();
  await p.press();
  assert.notEqual(p.sent[0].submissionId, p.sent[1].submissionId);
});

test('after another refusal the send keeps its id', async () => {
  const p = page([[false, 'invalid-input'], [true]]);
  await p.press();
  await p.press();
  assert.equal(p.sent[0].submissionId, p.sent[1].submissionId);
});

test('a send that times out is repeated with the same id',
  { timeout: 3000 }, async () => {
  const p = page(['hang', [true]]);
  p.form.dataset.timeout = '20';
  await p.press();
  await p.press();
  assert.equal(p.sent[0].submissionId, p.sent[1].submissionId);
});

test('a card number in a field is never sent', async () => {
  const p = page([[true]], [['message', 'pay 4111 1111 1111 1111']]);
  await p.press();
  assert.equal(p.sent.length, 0);
});

test('a page in place of an answer is not "sent"', async () => {
  const p = page(['page', [true]]);
  await p.press();
  // the button stays ready: nothing was taken
  assert.equal(p.button.disabled, false);
  await p.press();
  assert.equal(p.sent[0].submissionId, p.sent[1].submissionId);
});
