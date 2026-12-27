// A held piece always has an open row: a video its film holds answers with
// that row, as a lost send does, and any other fault stays a fault.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { heldVideo } from './lib/social-held.mjs';
import { heldError, heldRow } from './lib/held-row.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'held-video-'));
const row = () => heldRow({ order: 'INT-v', matter: 'INT-v/made-0011',
  seat: 'quality-reviewer', at: '2026-12-27T00:00:00Z',
  why: "we can't tell whether 2 picture(s) were bought" });

test('a film that holds its video answers with its row', async () => {
  const held = row();
  const got = await heldVideo(dir(), 'INT-v', async () => {
    throw heldError(held);
  });
  assert.deepEqual(got, { held: [held] });
});

test('any other fault is not dressed as a hold', async () => {
  await assert.rejects(heldVideo(dir(), 'INT-v', async () => {
    throw new Error('ffmpeg is missing');
  }), /ffmpeg is missing/);
});
