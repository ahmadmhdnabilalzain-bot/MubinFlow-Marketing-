// Review round 2 (w-review web): forms are bound to the site's own
// form endpoint, the QA gate is told the handler, and it reads the
// final site, after the technical layer.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makersFor } from './lib/website-makers.mjs';
import { bindForms } from './lib/site-form-bind.mjs';
import { clearPage, config as loopOf, stepAsk,
} from './lib/gen-loop-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wam-'));
const docFile = path.join(dir, 'concept.json');
fs.writeFileSync(docFile, JSON.stringify({ body: { landingConcepts: [
  { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' }] } }));
const order = { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept'], picks: [], spend: { cap: 3 },
  orderId: 'o1', payments: [{ order: 'o1', paid: true }],
  records: [{ artifact: 'council-record' }, { artifact: 'concept-preview' },
    { artifact: 'website-concept', files: [docFile] }] };
const put = () => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(f, JSON.stringify(order));
  return f;
};
const ANSWER = 'Mubin is a marketing studio in Dubai that serves businesses '
  + 'across the UAE. The team plans the work, makes each piece, and shows '
  + 'it to the client for approval before anything is published, with the '
  + 'scope and price model written down first.';
const mount = (id, props = '{}') => `<div data-mf-block="${id}" `
  + `data-mf-props='${props}' style="min-height:200px"><p>${ANSWER}</p></div>`;
const page = (...m) => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
  + `<title>Mubin</title></head><body><header>Mubin</header><main>`
  + `<h1>Clear</h1><p>${ANSWER}</p>${m.join('')}`
  + `${'<p>x</p>'.repeat(400)}</main></body></html>`;

const build = async (pages, extra = {}) => {
  const f = put();
  const asks = [];
  const ask = async (r) => { asks.push(r.task);
    return { text: pages[Math.min(asks.length, pages.length) - 1],
      costUsd: 0.1, model: 'claude-sonnet-5-5' }; };
  const m = makersFor({ live: true, ask: stepAsk(ask), loop: loopOf(false),
    clip: async () => [], qa: async () => [],
    eye: clearPage, ...extra })['website-build'];
  const r = await m({ order: JSON.parse(fs.readFileSync(f, 'utf8')),
    file: f, jobNumber: 'j' });
  return { r, asks, build: path.join(path.dirname(f), 'build') };
};


const FORM = '<form id="contact" action="#"><label>Name <input name="n">'
  + '</label><button>Send</button></form>';

test('bindForms binds an unbound form and keeps a bound one', () => {
  const r = bindForms(`${FORM}<form action="/api/forms/x"></form>`);
  assert.match(r.html, /id="contact" action="\/api\/forms\/contact" /);
  assert.match(r.html, /data-handler="site-forms"/);
  assert.match(r.html, /<form action="\/api\/forms\/x">/);
  assert.deepEqual(r.bound, ['contact']);
});

test('the built page has no unbound form and QA is told the handler, '
  + 'and reads the page again after the layer', async () => {
  const seen = [];
  const { r, build: out } = await build([page(FORM)],
    { qa: async (f, d) => { seen.push([fs.readFileSync(f, 'utf8'), d]);
      return []; }, origin: 'https://example.test', now: '2026-12-20' });
  assert.ok(r.records, JSON.stringify(r));
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.match(html, /action="\/api\/forms\/contact"/);
  assert.equal(seen.length, 2, 'once in the repair loop, once at the end');
  // the site server's click count is stood in for, beside the form handler
  assert.deepEqual(seen[0][1],
    { handlers: ['site-forms'], posts: ['/api/count'] });
  assert.ok(!/action="#"/.test(seen[1][0]));
  assert.match(seen[1][0], /application\/ld\+json|canonical|<meta/i,
    'the last read is of the page after the technical layer');
});

test('a fault only the final site shows stops the build', async () => {
  let n = 0;
  const { r, build: out } = await build([page('')],
    { qa: async () => (n += 1) === 2 ? ['390 px: dead link: <a>'] : [],
      origin: 'https://example.test', now: '2026-12-20' });
  assert.equal(r.ok, false);
  assert.match(r.message, /final site is not kept.*dead link/);
  assert.ok(!fs.existsSync(path.join(out, 'index.html')));
});
