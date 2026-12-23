// The starter's brief form says "sent" only after the server said yes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tsImport } from 'tsx/esm/api';

const src = '../templates/micro-starter/src/';
const load = () => tsImport(`${src}submit.ts`, import.meta.url);
const yes = async () => ({ ok: true });
const body = {};

test('with no address it says it is not connected', async () => {
  const { submit } = await load();
  let calls = 0;
  await assert.rejects(submit('', 'a@example.com', body,
    async () => { calls += 1; return { ok: true }; }),
  /not connected/);
  assert.equal(calls, 0);
});

test('a refusal or a dead line is never a success', async () => {
  const { submit } = await load();
  for (const post of [async () => ({ ok: false }),
    async () => { throw new TypeError('fetch failed'); }]) {
    await assert.rejects(submit('https://x.test/f', 'a@example.com',
      body, post), /Could not send/);
  }
});

test('a yes is a success, and a bad email sends nothing', async () => {
  const { submit } = await load();
  await submit('https://x.test/f', 'a@example.com', body, yes);
  await assert.rejects(submit('https://x.test/f', 'nope', body, yes),
    /Add an email/);
});

test('the form sends through that one function', () => {
  const brief = fs.readFileSync(new URL(`${src}brief.ts`,
    import.meta.url), 'utf8');
  assert.match(brief, /await submit\(SUBMIT_URL, email, data\)/);
  assert.doesNotMatch(brief, /wait\(\d+\); return/);
});

test('the on and off choices go with the brief', async () => {
  const { choices } = await load();
  const sent = [];
  const sw = (name, on) => ({ getAttribute: (k) => (
    k === 'aria-label' ? name : on) });
  choices({ append: (k, v) => sent.push([k, v]) },
    [sw('Arabic', 'true'), sw('Urgent', 'false')]);
  assert.deepEqual(sent, [['Arabic', 'true'], ['Urgent', 'false']]);
});
