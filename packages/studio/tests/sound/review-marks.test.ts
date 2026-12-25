// A misspelt key in a tie must not be dropped silently.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { composeSoundEvents } from '../../src/sound/compose';

const run = (at: unknown) => composeSoundEvents({
  canvas: { width: 1080, height: 1920, fps: 30, frames: 300 },
  tracks: [{ id: 't', clips: [{ id: 'card', from: 60, to: 299 }] }],
  soundEvents: [{ event: 'hit', at }],
}, fs.mkdtempSync(path.join(os.tmpdir(), 'marks-')));

describe('a tie with a key it does not know', () => {
  it('is refused by name, not read as no offset', () => {
    expect(() => run({ clip: 'card', offset: 2 }))
      .toThrow(/does not know "offset"/);
  });
});
