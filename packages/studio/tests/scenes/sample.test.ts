// The sample scene (a made-up roastery's orders screen): it passes
// every check and produces what each mode promises.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderScene } from '../../src/scenes';
import { SAMPLE, skipReason, tmp } from './helpers';

const reason = skipReason();
if (reason) console.warn(`scene tests skipped: ${reason}`);
const d = describe.skipIf(reason !== null);

d('the sample scene', () => {
  it('stills: six frames at full size and a contact sheet', async () => {
    const out = tmp();
    const r = await renderScene({ folder: SAMPLE, mode: 'stills', out });
    expect(r.refusals).toEqual([]);
    expect(r.files).toHaveLength(7);
    expect(r.measures).toMatchObject({ frames: 6, width: 1920,
      height: 1080 });
    expect(r.blocked).toEqual([]);
    expect(fs.statSync(path.join(out, 'contact.jpg')).size).toBeGreaterThan(
      20000);
  }, 120000);

  it('draft: a half-size film with its sound measured', async () => {
    const r = await renderScene({ folder: SAMPLE, mode: 'draft',
      out: tmp() });
    expect(r.refusals).toEqual([]);
    expect(r.measures).toMatchObject({ frames: 120, width: 960,
      height: 540, fps: 30, jumps: [] });
    expect(r.measures?.loudness).not.toBeNull();
  }, 120000);
});
