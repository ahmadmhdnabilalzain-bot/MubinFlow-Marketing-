// Every script that sends a queued render records the job and lets the
// record go only once the files are saved: by its own saved copy, or by
// handing the record to whoever files the piece.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// its own record of the job, kept by paidImage
const OWN_RECORD = ['tools/lib/preview-image.mjs'];
const CALL = /\brunFalOp\b/;

const scripts = ['tools', 'tools/lib'].flatMap((d) => fs.readdirSync(
  path.join(ROOT, d)).filter((n) => n.endsWith('.mjs')
    && !n.endsWith('.test.mjs')).map((n) => `${d}/${n}`));

test('every paid render a script sends is recorded', () => {
  const sends = scripts.filter((f) => f !== 'tools/lib/gen-loop-scan.mjs'
    && CALL.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.ok(sends.length >= 4, sends.join(' '));
  const bare = sends.filter((f) => !OWN_RECORD.includes(f))
    .filter((f) => {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return !/paidJobsDir\(\)/.test(code)
        || !/keptThenLetGo\(|paidRecords:/.test(code);
    });
  assert.deepEqual(bare, []);
});
