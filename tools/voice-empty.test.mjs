// Speech that comes back as no sound is a failed take, never a silent
// film: the voice step throws, so the film records why and is held.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { voiceOf } from './lib/social-genfilm.mjs';

for (const bytes of [Buffer.alloc(0), undefined]) {
  test(`speech with ${bytes ? 'no bytes' : 'nothing'} fails`, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-'));
    await assert.rejects(voiceOf({ film: { shots: [{ line: 'Hello' }],
      speaker: { voice: { language: 'en' } } }, list: [], id: 'p1', dir,
    d: { castVoice: async () => ({ voiceId: 'v', name: 'n' }),
      speech: async () => ({ bytes, costUsd: 0 }),
      seconds: async () => 1 } }), /the voice came back empty/);
    assert.ok(!fs.existsSync(path.join(dir, 'p1-voice.mp3')));
  });
}
