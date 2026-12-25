import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { legalChanges } from './lib/site-legal-offer.mjs';

const GONE = 'يحفظه Flow - Clinics و Flow - Brokers.';
const CUT = 'يحفظه و Flow - Brokers.';
const facts = { legal: { terms: { ar: GONE } }, live: ['Flow - Brokers'],
  products: [], offerWords: 'Brokerage work.' };
const seat = async ({ step, task }) => {
  if (step === 'talk-legal-read') {
    return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
      ({ id, settled: true, words: 'It does what I asked.' })) });
  }
  return step.startsWith('legal-language') ? '{"changes":[]}'
    : JSON.stringify({ to: CUT });
};

test('a legal edit already confirmed is taken up again, not a crash',
  async () => {
    const ctx = { order: {}, seat,
      cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'legal-again-')) };
    const first = await legalChanges(ctx, facts);
    const again = await legalChanges(ctx, facts);
    assert.equal(again[0].to, first[0].to);
    assert.equal(ctx.order.talks.length, 1);
  });
