// The site's server part on the local Cloudflare runtime (workerd, via
// miniflare) with a local D1: nothing is created in any account.
// Run: node packages/site-deploy/proof/site-worker.mjs
import fs from 'node:fs';
import { here, script, serve } from './local.mjs';

const BASE = 'https://demo.example';
const DAY = /\d{4}-\d\d-\d\d\|/;
const post = (mf, path, body, headers = {}) => mf.dispatchFetch(
  BASE + path, { method: 'POST', body: new URLSearchParams(body).toString(),
    headers: { 'content-type': 'application/x-www-form-urlencoded',
      origin: BASE, ...headers } });
const enquiry = (over = {}) => ({ formId: 'contact', lang: 'en',
  submissionId: 'proof-0001', name: 'TEST person',
  email: 'test@demo.example', message: 'TEST enquiry', website: '',
  product: 'insurance-brokers', kind: 'demo', consent: 'on',
  filledMs: '60000', ...over });
const out = [`script bytes: ${script.length}`];
let failed = 0;
async function check(name, res, want) {
  const r = await res;
  const text = (await r.text()).slice(0, 120);
  const ok = r.status === want;
  failed += ok ? 0 : 1;
  out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${r.status} ${text}`);
}
async function counts(mf, name, want) {
  const rows = await (await mf.dispatchFetch(`${BASE}/__counts`)).json();
  const got = rows.map((r) => `${r.key.replace(DAY, '')} ${r.n}`).sort();
  const ok = JSON.stringify(got) === JSON.stringify(want);
  failed += ok ? 0 : 1;
  out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${JSON.stringify(got)}`);
}

// no inbox yet: live refuses the send rather than losing it
const unset = serve();
await unset.dispatchFetch(`${BASE}/__schema`);
await check('stage not set, form', post(unset, '/api/forms/contact',
  enquiry()), 503);
await unset.dispatchFetch(`${BASE}/__counts`);
await unset.dispatchFetch(`${BASE}/__schema`);
await counts(unset, 'nothing counted when refused', []);
await unset.dispose();

const mf = serve('preview', { limit: 6 });
await mf.dispatchFetch(`${BASE}/__schema`);
await check('preview send', post(mf, '/api/forms/contact', enquiry()), 200);
await check('spam trap filled', post(mf, '/api/forms/contact',
  enquiry({ website: 'x', submissionId: 'proof-0002' })), 422);
await check('no consent', post(mf, '/api/forms/contact',
  enquiry({ consent: '', submissionId: 'proof-0003' })), 422);
await check('other site', post(mf, '/api/forms/contact', enquiry(),
  { origin: 'https://elsewhere.example' }), 403);
await check('click in preview', post(mf, '/api/count',
  { event: 'marketing_start_clicked', language: 'ar' }), 204);
await check('unknown event', post(mf, '/api/count',
  { event: 'other', language: 'en' }), 422);
await counts(mf, 'preview sends are kept apart, marked TEST', [
  'TEST contact_request_sent|product=insurance-brokers|language=en 1',
  'TEST marketing_start_clicked|language=ar 1']);
const from = { 'cf-connecting-ip': '203.0.113.9' };
await check('longest Arabic message', post(mf, '/api/forms/contact',
  enquiry({ lang: 'ar', message: 'ب'.repeat(1900),
    submissionId: 'proof-0004' }), from), 200);
await check('a forged subject', post(mf, '/api/forms/contact',
  enquiry({ product: 'x\nName: y' }), from), 422);
await check('a huge body', post(mf, '/api/forms/contact',
  enquiry({ message: 'x'.repeat(70_000) }), from), 400);
await check('a long click id', post(mf, '/api/count',
  { event: 'marketing_start_clicked', language: 'ar',
    sendId: 'z'.repeat(500) }), 422);
for (let i = 0; i < 3; i += 1) {
  await post(mf, '/api/forms/contact', enquiry(), from);
}
await check('one connection over the limit', post(mf,
  '/api/forms/contact', enquiry(), from), 429);
await mf.dispose();

// the counting itself, on D1: live stage, clicks need no inbox
const live = serve('live', { limit: 100 });
await live.dispatchFetch(`${BASE}/__schema`);
const click = (sendId, language = 'en') => post(live, '/api/count',
  { event: 'marketing_start_clicked', language, sendId });
await Promise.all(Array.from({ length: 20 }, (_, i) => click(`c-${i}`)));
await click('c-1');
await click('c-ar', 'ar');
await counts(live, '20 at once, one repeat, one Arabic',
  ['marketing_start_clicked|language=ar 1',
    'marketing_start_clicked|language=en 20']);
const test = await live.dispatchFetch(`${BASE}/api/forms/contact`);
const said = await test.text();
const unready = test.status === 200 && said.includes('mf-form-server')
  && said.includes('"ready":false');
failed += unready ? 0 : 1;
out.push(`${unready ? 'ok  ' : 'FAIL'} go-live test, no mail: ${said}`);
await live.dispose();
out.push(failed ? `${failed} FAILED` : 'all passed');
console.log(out.join('\n'));
fs.writeFileSync(`${here}site-worker.txt`, `${out.join('\n')}\n`);
process.exitCode = failed ? 1 : 0;
