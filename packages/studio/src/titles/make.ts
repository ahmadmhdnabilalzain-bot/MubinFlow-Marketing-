// The door the film flow calls: one order in, one ProRes 4444 file with
// transparency out.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { capturePage, fillBlank, layTogether, toProres } from './frames';
import { heroJob, renderSolid } from './hero';
import { planOf, readingProblem, type Piece, type Plan, type TitleOrder }
  from './order';
import { pageFor, type Layer } from './page';
import { SHAPES, sizeOf } from './rules';

export interface TitleFile {
  piece: Piece; file: string; seconds: number; frames: number;
  /** Seconds at which the words land, for the deep hit in the sound. */
  landsAt: number;
}

async function pageFrames(
  p: Plan, layer: Layer, work: string, subTop?: number,
): Promise<string> {
  const dir = path.join(work, layer);
  fs.mkdirSync(dir, { recursive: true });
  await capturePage(pageFor(p, layer, subTop), dir);
  return dir;
}

async function layersOf(p: Plan, work: string): Promise<string[]> {
  if (p.piece !== 'hero') return [await pageFrames(p, 'words', work)];
  const { job, subTop } = heroJob(p);
  const solid = path.join(work, 'solid');
  await renderSolid(job, solid);
  const [w, h] = SHAPES[p.shape];
  await fillBlank(solid, p.frames, w, h);
  return [await pageFrames(p, 'back', work), solid,
    await pageFrames(p, 'front', work, subTop)];
}

/** One name per order, so that two cards never share a file. */
export function titleName(p: Plan): string {
  const lang = /[\u0600-\u06ff]/.test(p.words) ? 'ar' : 'en';
  const id = createHash('sha256').update(JSON.stringify(p)).digest('hex');
  return `${p.piece}-${p.shape.replace(':', 'x')}-${lang}-`
    + `${id.slice(0, 8)}.mov`;
}

export async function makeTitle(
  order: TitleOrder, outDir: string,
): Promise<TitleFile> {
  const p = planOf(order);
  const short = readingProblem(p);
  if (short) throw new Error(short);
  fs.mkdirSync(outDir, { recursive: true });
  // kept until the file is whole, so a render that died is taken up where
  // it stopped
  const work = path.join(outDir, `${titleName(p)}.work`);
  const done = path.join(work, 'done');
  await layTogether(await layersOf(p, work), done, p.fps,
    sizeOf(p.shape, p.size));
  const file = path.join(outDir, titleName(p));
  const part = path.join(work, 'part.mov');
  await toProres(done, part, p.fps);
  fs.renameSync(part, file);
  fs.rmSync(work, { recursive: true, force: true });
  return { piece: p.piece, file, seconds: p.seconds, frames: p.frames,
    landsAt: p.hitFrames[0] / p.fps };
}
