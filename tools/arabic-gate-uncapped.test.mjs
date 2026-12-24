process.env.MF_USAGE_SERVICE ??= 'website';
// LEDGER 4vr: the owner let the AI Arabic checker run on our client
// messages. Its USD 15 cap is superseded (lead, 22 Dec: no cost limits
// before launch, 4ui and 4ys): no money cap stops the gate's Claude
// calls, even on a job already past a cap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ARABIC_GATE_JOB } from './claude-seat.mjs';
import {
  capRefusal, writeCap, spendNote,
} from './lib/usage.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-cap-'));
const dir = path.join(root, 'internal', ARABIC_GATE_JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 15);
const ctx = { job: ARABIC_GATE_JOB, step: 'gate-x', root };

test('4vr: no money cap stops a Claude call of the Arabic gate', () => {
  assert.equal(capRefusal(ctx, 'anthropic', 100), null);
});

test('4vr planted: the same job and cap flags another vendor', () => {
  assert.equal(capRefusal(ctx, 'google', 100), null);
  assert.match(spendNote(ctx, 'google', 100), /figure is USD 15/);
});
