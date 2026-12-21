// A browser opened for a Rive file must be closed even when the page
// cannot be set up. The browser is a stand-in: no Chromium needed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const closed = vi.fn();
vi.mock('playwright-core', () => ({ chromium: { launch: async () => ({
  newPage: async () => { throw new Error('page failed'); },
  close: async () => { closed(); },
}) } }));
vi.mock('../../src/browser', () => ({ findChromium: () => '/fake/chrome' }));

import { probeRive } from '../../src/rive/render-rive';

describe('the browser of a Rive run', () => {
  it('is closed when the page cannot be made', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rive-'));
    fs.writeFileSync(path.join(dir, 'rive.js'), '');
    fs.writeFileSync(path.join(dir, 'rive.wasm'), '');
    await expect(probeRive('x.riv', dir)).rejects.toThrow('page failed');
    expect(closed).toHaveBeenCalledTimes(1);
  });
});
