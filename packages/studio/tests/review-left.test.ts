// What was left open in the studio: the canvas limit before worker
// pages, sound folders, a render that goes on, the batch record, and
// the sound engine on the scene command line.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { runBatch } from '../src/batch/run';
import {
  captureMissing, codeFiles, framesDir, sweep,
} from '../src/resume';
import { limitsOf } from '../src/scenes/limits';
import { openSession } from '../src/scenes/session';
import { expandSoundEvents } from '../src/sound/compose';

const here = path.dirname(fileURLToPath(import.meta.url));
const sample = path.join(here, 'scenes', 'sample');
const tmp = (p: string) => fs.mkdtempSync(path.join(os.tmpdir(), p));

describe('a canvas over the limit', () => {
  it('is refused before any page is opened at its size', async () => {
    const opened = openSession({ folder: sample, scale: 1, workers: 2,
      limits: limitsOf({ maxSide: 1000 }) });
    await expect(opened.then(async (s) => {
      await s.close();
      return 'opened';
    })).rejects.toMatchObject({ refusal: { code: 'limit-side' } });
  }, 60000);
});

describe('made sounds', () => {
  it('are written where the caller will clear them', () => {
    const dir = tmp('left-');
    expandSoundEvents({ canvas: { fps: 30, frames: 60 },
      soundEvents: [{ event: 'hit', at: 1 }] }, dir);
    expect(fs.readdirSync(dir).some((f) => f.endsWith('.wav'))).toBe(true);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('a render that died', () => {
  it('goes on from the frames on disk', async () => {
    const dir = tmp('left-frames-');
    const asked: number[][] = [];
    const stream = (dieAt: number) => async (frames: number[],
      take: (b: Buffer) => Promise<void>) => {
      asked.push(frames);
      for (const f of frames) {
        if (f === dieAt) throw new Error('died');
        await take(Buffer.from(`frame ${f}`));
      }
    };
    await expect(captureMissing(dir, 6, stream(4))).rejects
      .toThrow('died');
    await captureMissing(dir, 6, stream(-1));
    expect(asked[1]).toEqual([4, 5]);
    expect(fs.readFileSync(path.join(dir, '000005.png'), 'utf8'))
      .toBe('frame 5');
    expect(fs.readdirSync(dir)).toHaveLength(6);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('a batch', () => {
  it('records each row as it finishes', async () => {
    const d = tmp('left-batch-');
    const templateFile = path.join(d, 't.json');
    fs.writeFileSync(templateFile, '{"title":"{{title}}"}');
    const seen: number[] = [];
    const outDir = path.join(d, 'out');
    await runBatch({ templateFile, outDir, rows: [{ id: 'a', title: '1' },
      { id: 'b', title: '2' }], render: async () => {
      const f = path.join(outDir, 'manifest.json');
      seen.push(fs.existsSync(f)
        ? JSON.parse(fs.readFileSync(f, 'utf8')).rows.length : 0);
      return { frames: 1, bytes: 1 };
    } });
    expect(seen).toEqual([0, 1]);
    fs.rmSync(d, { recursive: true, force: true });
  });
});

describe('the scene command line', () => {
  it('has the sound engine', () => {
    const d = tmp('left-cli-');
    fs.cpSync(sample, d, { recursive: true });
    fs.writeFileSync(path.join(d, 'cues.json'), JSON.stringify({ cues: [
      { id: 'boom', event: 'hit', at: 1 }] }));
    const out = execFileSync(process.execPath, ['--import', 'tsx',
      path.join(here, '..', 'src', 'scenes', 'cli.ts'), d, '--mode',
      'draft', '--out', path.join(d, 'out')], { encoding: 'utf8',
      cwd: path.join(here, '..') });
    const r = JSON.parse(out);
    expect(r.unsounded).toEqual([]);
    expect(r.measures.loudness).not.toBeNull();
    fs.rmSync(d, { recursive: true, force: true });
  }, 240000);
});

describe('the frames of a changed render', () => {
  it('are not reused after a file it reads changes', () => {
    const d = tmp('left-key-');
    const f = path.join(d, 'tone.wav');
    fs.writeFileSync(f, 'one');
    const first = framesDir(['same'], [f]);
    expect(framesDir(['same'], [f])).toBe(first);
    fs.writeFileSync(f, 'longer');
    const second = framesDir(['same'], [f]);
    expect(second).not.toBe(first);
    for (const p of [d, first, second]) {
      fs.rmSync(p, { recursive: true, force: true });
    }
  });
  it('are not reused after the studio code changes', () => {
    expect(codeFiles().some((f) => f.endsWith('renderer.ts'))).toBe(true);
  });
});

describe('kept frames on a filling disk', () => {
  const kept = (root: string, name: string, age: number, pid?: number) => {
    const d = path.join(root, `studio-resume-${name}`);
    fs.mkdirSync(d);
    if (pid) fs.writeFileSync(path.join(d, '.pid'), String(pid));
    const at = new Date(Date.now() - age * 60_000);
    fs.utimesSync(d, at, at);
    return d;
  };
  it('go oldest first until 10 GB are free, never one in use', () => {
    const root = tmp('left-sweep-');
    const used = kept(root, 'used', 90, process.pid);
    const old = kept(root, 'old', 60, 999_999_999);
    const mid = kept(root, 'mid', 30);
    const young = kept(root, 'young', 1);
    let free = 8e9;
    sweep(root, () => {
      free = fs.existsSync(old) ? 8e9 : 11e9;
      return free;
    });
    expect([used, old, mid, young].map((d) => fs.existsSync(d)))
      .toEqual([true, false, true, true]);
    sweep(root, () => 1);
    expect([used, mid, young].map((d) => fs.existsSync(d)))
      .toEqual([true, false, false]);
    fs.rmSync(root, { recursive: true, force: true });
  });
});
