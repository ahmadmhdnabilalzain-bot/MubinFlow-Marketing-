// An Arabic question that holds a Latin name reads as one line of words,
// and a page that is too wide names the element that makes it so.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isolateLatin } from './lib/site-build/html.mjs';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { questions } from './lib/site-build/pages/product.mjs';

const css = fs.readFileSync(new URL('./lib/site-build/pages/product.css',
  import.meta.url), 'utf8');
const words = 'ماذا يشمل MubinFlow - Insurance Brokers لشركات وساطة '
  + 'التأمين في الإمارات؟';
const page = (body) => '<!doctype html><html lang="ar" dir="rtl"><head>'
  + '<meta name="viewport" content="width=device-width"><style>'
  + `:root{--edge:1rem;--line:#333;--muted:#999}body{margin:0}${css}`
  + `</style></head><body>${body}</body></html>`;

test('the question is one box beside its sign, at 320 px too', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'faq-'));
  const faq = questions([{ question: { ar: words }, answer: { ar: words } }],
    'ar');
  const bare = faq.replace(/<\/?span[^>]*>/g, '')
    .replace('MubinFlow - Insurance Brokers', '<bdi style="white-space:'
      + 'nowrap">MubinFlow - Insurance Brokers and one more</bdi>');
  fs.writeFileSync(path.join(dir, 'good.html'), page(isolateLatin(faq)));
  fs.writeFileSync(path.join(dir, 'planted.html'), page(bare));
  const { faults } = await layoutFaults(dir, ['good.html', 'planted.html']);
  assert.deepEqual(faults.get('good.html'), []);
  assert.match(faults.get('planted.html').join(' '),
    /320 px: scrolls sideways by \d+ px \(\w+\./);
  assert.equal((faq.match(/<summary><span class="q">/g) ?? []).length, 1);
});
