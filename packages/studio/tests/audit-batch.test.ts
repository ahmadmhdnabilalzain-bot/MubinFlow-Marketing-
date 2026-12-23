import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runBatch } from '../src/batch/run';
import { orderedClips } from '../src/scene';
import { renderMix } from '../src/sound/render';

const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'aud-'));

describe('a batch', () => {
  it('keeps going when one row cannot be written', async () => {
    const dir = tmp();
    const templateFile = path.join(dir, 't.json');
    fs.writeFileSync(templateFile, JSON.stringify({ title: '{{title}}' }));
    const outDir = path.join(dir, 'out');
    fs.mkdirSync(path.join(outDir, 'compositions', 'a.json'),
      { recursive: true });
    const r = await runBatch({ templateFile, outDir,
      rows: [{ id: 'a', title: 'x' }, { id: 'b', title: 'y' }],
      render: async () => ({ frames: 1, bytes: 1 }) });
    expect(r.manifest.rows.map((x) => x.status))
      .toEqual(['failed', 'done']);
  });
});

describe('clip order', () => {
  it('holds past a hundred clips in a track', () => {
    const clips = (p: string, n: number) => Array.from({ length: n },
      (_, i) => ({ id: `${p}${i}`, layer: 1 }));
    const order = orderedClips({ tracks: [{ clips: clips('a', 150) },
      { clips: clips('b', 1) }] } as never).map((c) => c.id);
    expect(order.at(-1)).toBe('b0');
  });
});

describe('a silent mix plan', () => {
  it('renders without a loudness target', async () => {
    const out = path.join(tmp(), 'm.wav');
    await renderMix({ graph: 'anullsrc=r=48000:cl=stereo:d=1[m]',
      out: '[m]' } as never, [], out);
    expect(fs.existsSync(out)).toBe(true);
  });
});
