// The brand sheet's own Arabic lines pass the gate's free engine checks
// as they are sent, so no paid rewrite is asked of a term that must
// stay as it is (22 December: "(CRM)" in the English did just that).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { marketingEngineFaults } from '../packages/arabic-gate/src/index.ts';
import { gatedLines } from './lib/site-sheet-lines.mjs';

test('every sheet line passes the engine as sent, in one call',
  async (t) => {
    const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-eng-'));
    t.after(() => fs.rmSync(cacheDir, { recursive: true, force: true }));
    const sent = [];
    const pageGate = async (lines) => {
      sent.push(lines);
      return { approved: true, lines };
    };
    for (const own of [true, false]) {
      const out = await gatedLines({ cacheDir, pageGate }, own, true);
      assert.match(out['crm-not'].en, /\(CRM\)/);
    }
    assert.equal(sent.length, 2);
    assert.deepEqual(sent.flatMap((l) => marketingEngineFaults(l)), []);
  });
