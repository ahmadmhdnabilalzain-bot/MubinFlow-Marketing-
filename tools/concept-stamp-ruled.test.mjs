// The review's footer names a concept talk that still holds: a ruling not
// acted on is not hidden behind a later confirmed talk (LEDGER 5dp).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { hearConcept } from './lib/concept-talk.mjs';
import { reviewTalkFault } from './lib/media-talk.mjs';

const talk = (name, more) => ({ id: `job-1/concept-${name}`,
  state: 'confirmed', turns: [], ...more });

test('a ruled concept talk not acted on holds the review', async () => {
  const abs = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-')),
    'review.md');
  fs.writeFileSync(abs, 'The review.\n');
  const c = { reviews: [{ abs }], doc: { record: { envelope:
    { version: 1 } } }, talks: { talks: [
    talk('review', { stands: false }), talk('distinct')] } };
  await hearConcept(c, { kind: 'gate', fix: [] }, { job: 'job-1' }, {});
  assert.match(reviewTalkFault(fs.readFileSync(abs, 'utf8')),
    /concept-review/);
});
