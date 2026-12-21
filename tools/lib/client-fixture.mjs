// A LABELLED, INVENTED fixture client for the client-memory proofs: no
// real client, figure or picture. "Fixture Dates Co" does not exist.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addPiece, attachResults, writeRecord } from './client-record.mjs';

export const FIXTURE = 'FIXTURE (invented, not a client)';

export const piece = (o) => ({ id: 'p1', date: '2026-09-10',
  channel: 'instagram', format: 'reel-15s',
  idea: 'the first date of the harvest, shown as a countdown',
  hook: 'Forty days until the first date drops',
  visualWorld: 'film', heroDevice: 'video', paletteFamily: 'warm',
  pictures: [{ name: 'frame-a', hash: '00ff00ff00ff00ff' }], ...o });

/** A fixture client folder holding one delivered order with results. */
export function fixtureClient() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-memory-'));
  let r = addPiece({ version: 1, pieces: [] }, piece());
  r = addPiece(r, piece({ id: 'p2', date: '2026-09-12',
    format: 'carousel-5', idea: 'a gift box built one date at a time',
    hook: 'Build a gift box in five dates', visualWorld: 'product-macro',
    heroDevice: 'photograph', paletteFamily: 'earthy',
    pictures: [{ name: 'frame-b', hash: 'f0f0f0f0f0f0f0f0' }] }));
  r = attachResults(r, 'p1', { period: '2026-09', impressions: 40000,
    metrics: { ctr: 0.021, cpc: 1.4 } });
  r = attachResults(r, 'p2', { period: '2026-09', impressions: 30000,
    metrics: { ctr: 0.012, cpc: 2.1 } });
  writeRecord(dir, r);
  return { dir, record: r };
}
