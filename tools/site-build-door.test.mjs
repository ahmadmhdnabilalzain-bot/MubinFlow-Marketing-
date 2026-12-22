// The site's address and name as a visitor and a search engine meet them:
// the host sends the root on before a page loads, and the order's own id
// is never shown as the business's name.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { frontDoor } from './lib/site-build/compose.mjs';
import { publicName, siteStep } from './lib/site-build/step.mjs';
import { serve } from './lib/site-vitals.mjs';

test('the root is sent on by the host, in one step', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'door-'));
  frontDoor({ out, brand: 'Kestrel Bakery', origin: 'https://a.example',
    pages: [{ files: { en: 'en/index.html' } }] });
  const s = await serve(out);
  try {
    const r = await fetch(`${s.url}/`, { redirect: 'manual' });
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), '/en/');
  } finally { await s.close(); }
  assert.match(fs.readFileSync(path.join(out, 'index.html'), 'utf8'),
    /<title>Kestrel Bakery<\/title>/);
});

test('the public name is the order\'s, never its id', async () => {
  assert.equal(publicName({ client: 'kestrel-site',
    names: { en: 'Kestrel Bakery' } }, {}), 'Kestrel Bakery');
  const r = await siteStep({ order: { client: 'kestrel-site' },
    file: '/nowhere/order.json' }, {}, {}, {});
  assert.match(r.message, /no public name/);
});
