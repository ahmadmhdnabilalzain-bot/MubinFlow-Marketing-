// Preview before the app address is given: the Start button stays on the
// page, and the QA server answers the count as the host's server would.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from './lib/site-qa-serve.mjs';
import { APP_PENDING } from './lib/site-build/pages/needs.mjs';
import { closing } from './lib/site-build/pages/product.mjs';

const p = { name: 'MubinFlow - Marketing', live: { en: 'Live' } };

test('a pending button has its target on the page', () => {
  const act = `<a class="btn" href="${APP_PENDING}">Start</a>`;
  assert.match(closing(p, 'en', act), /id="client-app-pending"/);
  assert.doesNotMatch(closing(p, 'en', '<a href="/x">Start</a>'), / id=/);
});

const post = async (dir, url) => {
  const s = await serve(dir);
  const r = await fetch(s.origin + url, { method: 'POST' });
  await s.close();
  return r.status;
};

test('the count is answered only for a build with a server part',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-serve-'));
    assert.equal(await post(dir, '/api/count'), 404);
    fs.writeFileSync(`${dir}.server.json`, '{}');
    assert.equal(await post(dir, '/api/count'), 204);
    assert.equal(await post(dir, '/api/other'), 404);
  });
