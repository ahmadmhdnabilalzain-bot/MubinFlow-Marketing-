// Review of the site QA gate (w-review web): a link the page cannot
// resolve is a fault in the list, never a crash of the gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { siteQaFaults } from './lib/site-qa.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-qa-'));
const page = (body) => {
  const f = path.join(dir, `p${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(f, '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<meta charset="utf-8"><title>t</title><style>body{margin:0}.b{'
    + 'display:inline-block;padding:12px 20px;margin:8px}</style></head>'
    + `<body><main><h1>Clear systems.</h1>${body}</main></body></html>`);
  return f;
};

test('a link whose # has a bad percent sign is a fault, not a crash',
  async () => {
    const f = await siteQaFaults(page('<a class="b" href="#100%">Go</a>'),
      { widths: [390] });
    assert.ok(f.some((x) => /dead link/.test(x)), f.join('; '));
  });

test('a percent-encoded # that names an id is not a dead link',
  async () => {
    const f = await siteQaFaults(page('<a class="b" href="#caf%C3%A9">Go'
      + '</a><h2 id="café">Café</h2>'), { widths: [390] });
    assert.deepEqual(f.filter((x) => /dead link/.test(x)), []);
  });

test('a bound form passes the real gate; an unbound one fails it',
  async () => {
    const { bindForms } = await import('./lib/site-form-bind.mjs');
    const form = '<form id="c" action="#"><label>Name <input name="n" '
      + 'style="display:block;width:200px;height:30px"></label>'
      + '<button class="b">Send</button></form>';
    const handlers = ['site-forms'];
    const bound = await siteQaFaults(page(bindForms(form).html),
      { widths: [390], handlers });
    assert.deepEqual(bound.filter((x) => /form/.test(x)), []);
    const bare = await siteQaFaults(page(form), { widths: [390], handlers });
    assert.ok(bare.some((x) => /form without action/.test(x)), bare.join());
  });
