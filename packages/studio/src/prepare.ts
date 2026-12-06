// Before a render: lay the media out in a stage folder the page can
// read offline, extract footage frames, and measure what components
// asked to know (the picture behind their text).
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS } from './registry';
import { resolveProps } from './component';
import { grayBytes, probe, run } from './media';
import type { Composition, Source } from './schema';
import type { Prepared } from './scene';
import type { SourceInfo } from './node';
import { visibleCrop } from './picturekit';

const link = (from: string, to: string): void => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.rmSync(to, { force: true });
  fs.symlinkSync(path.resolve(from), to);
};

async function stageSource(
  s: Source, base: string, stage: string,
): Promise<SourceInfo> {
  const file = path.resolve(base, s.path);
  if (!fs.existsSync(file)) {
    throw new Error(`source "${s.id}": no file ${file}`);
  }
  const empty = { id: s.id, kind: s.kind, path: file, width: 0, height: 0,
    fps: 0, count: 0, url: '', dir: '' };
  if (s.kind === 'sound') return empty;
  const pr = await probe(file);
  if (s.kind !== 'footage') {
    const url = `media/${s.id}${path.extname(file)}`;
    link(file, path.join(stage, url));
    return { ...empty, width: pr.width, height: pr.height, url };
  }
  const dir = `frames/${s.id}`;
  const out = path.join(stage, dir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const fps = s.fps ?? pr.fps;
  await run('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=${fps}`,
    '-q:v', '2', path.join(out, '%05d.jpg')]);
  const count = fs.readdirSync(out).length;
  return { ...empty, width: pr.width, height: pr.height, fps, count, dir };
}

function percentile95(bytes: Uint8Array): number {
  const sorted = [...bytes].sort((a, b) => a - b);
  return (sorted[Math.floor(sorted.length * 0.95)] ?? 255) / 255;
}

/** Worst (95th percentile) sRGB gray of the text band of a source. */
async function bandGray(
  si: SourceInfo, stage: string, canvas: Composition['canvas'],
  y0: number, y1: number,
): Promise<number> {
  const v = visibleCrop(si.width, si.height, canvas.width, canvas.height);
  const crop = `${Math.floor(v.w)}:${Math.max(1, Math.floor(v.h * (y1 - y0)))}`
    + `:${Math.floor(v.x)}:${Math.floor(v.y + v.h * y0)}`;
  const files = si.kind === 'footage'
    ? [1, Math.ceil(si.count / 2), si.count].map((i) => path.join(stage,
      si.dir, `${String(i).padStart(5, '0')}.jpg`))
    : [path.join(stage, si.url)];
  const grays = await Promise.all(files.map(async (f) =>
    percentile95(await grayBytes(f, crop, 64, 64))));
  return Math.max(...grays);
}

async function analyse(
  c: Composition, sources: Record<string, SourceInfo>, stage: string,
): Promise<Record<string, number>> {
  const derived: Record<string, number> = {};
  for (const clip of c.tracks.flatMap((t) => t.clips)) {
    const def = COMPONENTS[clip.component];
    const a = def?.analyse?.(resolveProps(def, clip.props));
    const si = a ? sources[a.source] : undefined;
    if (a && si) {
      derived[`${clip.id}.gray`] = await bandGray(si, stage, c.canvas,
        a.y0, a.y1);
    }
  }
  return derived;
}

export async function prepare(
  c: Composition, base: string, stage: string,
): Promise<Prepared> {
  fs.mkdirSync(stage, { recursive: true });
  const sources: Record<string, SourceInfo> = {};
  for (const s of c.sources) sources[s.id] = await stageSource(s, base, stage);
  for (const f of c.fonts) {
    const file = path.resolve(base, f.file);
    if (!fs.existsSync(file)) {
      throw new Error(`font "${f.id}": no file ${file}`);
    }
    link(file, path.join(stage, 'fonts', path.basename(file)));
  }
  const derived = await analyse(c, sources, stage);
  return { composition: c, sources, derived };
}
