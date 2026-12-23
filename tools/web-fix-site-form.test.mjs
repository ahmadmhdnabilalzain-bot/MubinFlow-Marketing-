// The form block (W-WEB-FIX-SITE, item 1): the form's markup carries no
// script, the page gate keeps its one-script rule with a form on the
// page, and the runtime fills the form's hidden fields in a browser.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { register } from 'tsx/esm/api';
import { assemble, assembledFaults } from './lib/web-assemble.mjs';
import { serve } from './lib/site-qa-serve.mjs';
import { pageFaults } from './lib/website-build-maker.mjs';

register();
const { renderBlock, FormSpec } = await import(
  '../packages/site-forms/src/index.ts');
const { spec } = await import('../packages/site-forms/tests/kit.ts');
const form = renderBlock(FormSpec.parse(spec()), 'en');
const mount = `<div data-mf-block="site-form" data-mf-props='{}'>${form}</div>`;
const page = `<!doctype html>\n<html lang="en" dir="ltr"><head><title>T`
  + `</title></head><body><h1>Hi</h1>${mount}</body></html>`;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wf-form-'));

test('the form block holds no script', () => {
  assert.doesNotMatch(form, /<script/i);
  assert.doesNotMatch(pageFaults(page.padEnd(2500, ' ')).join(), /script/);
});

test('a page with a form keeps one script, ours, and a hashed CSP',
  async () => {
    const dir = tmp();
    const r = await assemble(page, { dir, files: [] });
    assert.equal(r.ok, true, JSON.stringify(r.faults));
    assert.deepEqual(assembledFaults(r.html, dir), []);
    assert.doesNotMatch(r.html, /<script(?![^>]*src=)/i);
    assert.deepEqual(r.blocks, ['site-form']);
  });

let chromium = null;
try { chromium = await (await import(
  '../packages/site-look/src/chromium.ts')).findChromium(); } catch { }

test('the runtime fills the form and follows the consent box',
  { skip: chromium ? false : 'no Chromium here', timeout: 90000 },
  async () => {
    const dir = tmp();
    const r = await assemble(page, { dir, files: [] });
    fs.writeFileSync(path.join(dir, 'index.html'), r.html);
    const site = keep(await serve(dir));
    const { chromium: pw } = createRequire(import.meta.url)('playwright');
    const b = await launch(pw, { executablePath: chromium,
      args: ['--no-sandbox'] });
    try {
      const p = await b.newPage();
      const errs = [];
      // the bare assembled page has no icons yet: their 404 is item 3's
      p.on('console', (m) => m.type() === 'error'
        && !/Failed to load resource/.test(m.text()) && errs.push(m.text()));
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`${site.origin}/index.html`);
      await p.waitForFunction(() => window.__mf?.done);
      const v = (n) => p.$eval(`[name=${n}]`, (e) => e.value);
      assert.match(await v('submissionId'), /.{8,}/);
      assert.match(await v('openedAt'), /^\d{13}$/);
      assert.equal(await v('consentAt'), '');
      await p.check('[name=consent]');
      assert.match(await v('consentAt'), /^\d{13}$/);
      await p.uncheck('[name=consent]');
      assert.equal(await v('consentAt'), '');
      // on send, how long the form was open: no clock time needed
      await p.$eval('form', (f) => { f.addEventListener('submit',
        (e) => e.preventDefault()); 
        f.dispatchEvent(new Event('submit', { cancelable: true })); });
      assert.match(await v('filledMs'), /^\d+$/);
      assert.deepEqual(errs, []);
    } finally { await b.close(); await site.close(); }
  });
