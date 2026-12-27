// A listed file left half copied is never handed out as the file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { heldFile } from './lib/live-evidence.mjs';
import { sha256 } from './lib/references.mjs';

test('a half copy is copied again, or not handed out', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'half-'));
  const refs = fs.mkdtempSync(path.join(os.tmpdir(), 'half-refs-'));
  const rel = 'lab/x/shot.png';
  fs.mkdirSync(path.join(root, 'lab', 'x'), { recursive: true });
  fs.mkdirSync(path.join(refs, 'lab', 'x'), { recursive: true });
  fs.writeFileSync(path.join(refs, rel), 'the whole picture');
  fs.writeFileSync(path.join(root, 'lab/x/a.sha256'),
    `${sha256(path.join(refs, rel))}  ${rel}\n`);
  fs.writeFileSync(path.join(root, rel), 'the wh');
  const none = path.join(refs, 'gone');
  assert.equal(heldFile(rel, root, none), null);
  assert.equal(heldFile(rel, root, refs), path.join(root, rel));
  assert.equal(fs.readFileSync(path.join(root, rel), 'utf8'),
    'the whole picture');
});
