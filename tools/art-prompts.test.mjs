// A one-off art script sends words an agent wrote from the maker's guide
// and read a second time (LEDGER 5bq, 5br): an image-effect source runs
// through the real gateway, with the vendor and the writer stood in.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { source, SOURCES } from '../packages/image-effects/live/sources.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { standInCalls } from './lib/prompt-record-testkit.mjs';
import { gatedFetch, withUsage } from './lib/usage.mjs';

const WORDS = 'A glass perfume bottle with amber liquid on rippled silk, '
  + 'rim light, dark studio, premium product photograph.';

/** The vendor, stood in: the submit and one status read. */
function vendor(sent) {
  return async (url, init = {}) => {
    if (init.method === 'POST') {
      sent.push(JSON.parse(init.body).prompt);
      return Response.json({ status_url:
        'https://api.higgsfield.ai/requests/r1/status' });
    }
    return Response.json({ status: 'completed',
      images: [{ url: 'https://files.example/p.png' }] });
  };
}

test('a source sends the reviewed words, and pays once', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'art-'));
  const dir = path.join(root, 'internal', 'INT-image-fx');
  fs.mkdirSync(dir, { recursive: true });
  standInCalls(dir, ['draft-1', 'stand-in-review']);
  const briefs = [];
  const ask = async (q) => {
    briefs.push(q.task);
    return q.review ? standInReading(q, WORDS)
      : { text: 'a bottle', callId: 'draft-1', costUsd: 0 };
  };
  const was = { fetch: globalThis.fetch, root: process.env.MF_JOBS_ROOT };
  const sent = [];
  let url;
  globalThis.fetch = vendor(sent);
  process.env.MF_JOBS_ROOT = root;
  try {
    url = await source(SOURCES[2], { gatedFetch, withUsage }, ask);
  } finally {
    globalThis.fetch = was.fetch;
    if (was.root === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = was.root;
  }
  assert.equal(url, 'https://files.example/p.png');
  assert.deepEqual(sent, [WORDS]);
  assert.match(briefs[0], /perfume bottle[\s\S]*Aspect ratio 3:4/);
  assert.match(briefs[0], /## Guide docs\/benchmarks\/makers\/picture-soul/);
  assert.match(fs.readFileSync(path.join(dir, 'prompt-records.jsonl'),
    'utf8'), /"paidFor":"picture"/);
});
