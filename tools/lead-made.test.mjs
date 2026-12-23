// A replayed build is filed by the flow's own command, so what it
// returned must be kept whole, naming the job folder's files.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { keepMade } from './lead/made.mjs';

test('the record and document are kept, naming the job files', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'made-'));
  const replayDir = path.join(cwd, 'replay');
  fs.mkdirSync(replayDir);
  const made = { doc: { body: 1 }, records: [{ artifact: 'website-build',
    files: ['replay/build/en/index.html'] }] };
  const [rec, doc] = keepMade(made, { replayDir,
    jobDir: path.join(cwd, 'jobs/a'), cwd });
  assert.deepEqual(JSON.parse(fs.readFileSync(rec)).files,
    ['jobs/a/build/en/index.html']);
  assert.deepEqual(JSON.parse(fs.readFileSync(doc)), { body: 1 });
  assert.deepEqual(keepMade({ ok: false }, { replayDir, jobDir: cwd }), []);
});
