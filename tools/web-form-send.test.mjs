// The form block in a real browser: a timed-out send keeps its id, a
// held one takes a fresh id, a long-open page still sends, a card
// number never leaves the page, and the visitor is told what happened.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { serve } from './lib/site-qa-serve.mjs';

register();
const { renderBlock, FormSpec } = await import(
  '../packages/site-forms/src/index.ts');
const { spec } = await import('../packages/site-forms/tests/kit.ts');
const form = renderBlock(FormSpec.parse(spec()), 'en')
  .replace('<form ', '<form data-timeout="600" ');
const page = `<!doctype html>\n<html lang="en" dir="ltr"><head><title>T`
  + `</title></head><body><h1>Hi</h1><div data-mf-block="site-form" `
  + `data-mf-props='{}'>${form}</div></body></html>`;

let chromium = null;
try { chromium = await (await import(
  '../packages/site-look/src/chromium.ts')).findChromium(); } catch { }
const skip = chromium ? false : 'no Chromium here';

/** A browser page of the form; `answers` is one of 'hang', 'held',
 * 'ok' for each send. */
async function open(answers, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-send-'));
  const r = await assemble(page, { dir, files: [] });
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const site = keep(await serve(dir));
  const { chromium: pw } = createRequire(import.meta.url)('playwright');
  const b = await launch(pw, { executablePath: chromium,
    args: ['--no-sandbox'] });
  const sent = [];
  try {
    const p = await b.newPage();
    await p.clock.install();
    await p.route('**/forms/contact', async (route) => {
      sent.push(Object.fromEntries(new URLSearchParams(
        route.request().postData())));
      const a = answers[sent.length - 1];
      if (a === 'hang') return;
      await route.fulfill({ status: a === 'ok' ? 200 : 422,
        contentType: 'application/json', body: JSON.stringify(a === 'ok'
          ? { ok: true, notice: 'Got it.' }
          : { ok: false, code: a, notice: 'Held, try again.' }) });
    });
    await p.goto(`${site.origin}/index.html`);
    await p.waitForFunction(() => window.__mf?.done);
    await p.fill('[name=name]', 'Amal Haddad');
    await p.fill('[name=email]', 'amal@customers.example');
    await p.check('[name=consent]');
    const note = () => p.$eval('.mf-notice', (e) => e.textContent);
    const press = async (count) => {
      await p.click('[type=submit]');
      await p.waitForTimeout(50);
      if (count !== undefined) assert.equal(sent.length, count);
    };
    const done = (state) => p.waitForSelector(
      `form[data-state=${state}]`);
    await run({ p, sent, note, press, done });
  } finally { await b.close(); await site.close(); }
}

test('a timed-out send keeps its id, a held one gets a new one',
  { skip, timeout: 90000 }, () => open(['hang', 'held', 'ok'],
    async ({ p, sent, note, press, done }) => {
      await press();
      await p.clock.fastForward(700);
      await done('failed');
      assert.match(await note(), /could not pass your message/);
      await press();
      await done('failed');
      assert.equal(await note(), 'Held, try again.');
      await press();
      await done('sent');
      assert.equal(sent[0].submissionId, sent[1].submissionId);
      assert.notEqual(sent[1].submissionId, sent[2].submissionId);
      assert.equal(await p.inputValue('[name=name]'), '');
    }));

test('a page left open for two days still sends',
  { skip, timeout: 90000 }, () => open(['ok'],
    async ({ p, sent, press, done }) => {
      await p.clock.fastForward('48:00:00');
      await press();
      await done('sent');
      const now = await p.evaluate(() => Date.now());
      for (const k of ['openedAt', 'consentAt']) {
        assert.ok(now - Number(sent[0][k]) < 86_400_000, k);
      }
      assert.ok(Number(sent[0].filledMs) < 86_400_000);
      assert.equal(sent[0].formId, 'contact');
      assert.equal(sent[0].lang, 'en');
    }));

test('a card number never leaves the page', { skip, timeout: 90000 },
  () => open([], async ({ p, sent, note, press, done }) => {
    await p.fill('[name=message]', 'Take 4111 1111 1111 1111 please');
    await press(0);
    await done('failed');
    assert.match(await note(), /card number/);
    assert.equal(sent.length, 0);
  }));
