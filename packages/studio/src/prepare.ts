// Before a render: lay the media out in a stage folder the page can
// read offline, extract footage frames, and measure what components
// asked to know (the picture behind their text).
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS } from './registry';
import { resolveProps } from './component';
import { grayBytes, probe, run } from './media';
import type { Analysis } from './component';
import type { Composition, Source } from './schema';
import type { Prepared } from './scene';
import type { SourceInfo } from './node';
import { visibleCrop } from './picturekit';
import { drawn, glyphTest } from './glyphs';

const link = (from: string, to: string): void => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.rmSync(to, { force: true });
  fs.symlinkSync(path.resolve(from), to);
};

const EMPTY = { width: 0, height: 0, fps: 0, count: 0, url: '', dir: '',
  ext: '' };

/** Files of a numbered pattern such as frames/%05d.png, in order. */
export function sequenceFiles(pattern: string): string[] {
  const dir = path.dirname(pattern);
  const m = /%0?(\d*)d/.exec(path.basename(pattern));
  if (!m) {
    throw new Error(`sequence path needs a %05d style number: ${pattern}`);
  }
  const re = new RegExp(`^${path.basename(pattern).replace(m[0],
    `\\d{${m[1] || 1},}`).replace(/\./g, '\\.')}$`);
  return fs.readdirSync(dir).filter((f) => re.test(f)).sort()
    .map((f) => path.join(dir, f));
}

async function stageSequence(s: Source, file: string, stage: string)
  : Promise<SourceInfo> {
  const files = sequenceFiles(file);
  if (files.length === 0) {
    throw new Error(`source "${s.id}": no files match ${file}`);
  }
  const dir = `frames/${s.id}`;
  const ext = path.extname(files[0] as string).slice(1);
  files.forEach((f, i) => link(f, path.join(stage, dir,
    `${String(i + 1).padStart(5, '0')}.${ext}`)));
  const pr = await probe(files[0] as string);
  return { id: s.id, kind: s.kind, path: file, ...EMPTY, width: pr.width,
    height: pr.height, fps: s.fps ?? 30, count: files.length, dir, ext };
}

async function stageFootage(s: Source, file: string, stage: string)
  : Promise<SourceInfo> {
  const pr = await probe(file);
  const dir = `frames/${s.id}`;
  const out = path.join(stage, dir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const fps = s.fps ?? pr.fps;
  const ext = s.alpha ? 'png' : 'jpg';
  const decoder = s.alpha && file.endsWith('.webm')
    ? ['-c:v', 'libvpx-vp9'] : [];
  const enc = s.alpha ? ['-pix_fmt', 'rgba'] : ['-q:v', '2'];
  await run('ffmpeg', ['-v', 'error', ...decoder, '-i', file, '-vf',
    `fps=${fps}`, ...enc, path.join(out, `%05d.${ext}`)]);
  return { id: s.id, kind: s.kind, path: file, ...EMPTY, width: pr.width,
    height: pr.height, fps, count: fs.readdirSync(out).length, dir, ext };
}

async function stageSource(
  s: Source, base: string, stage: string,
): Promise<SourceInfo> {
  const file = path.resolve(base, s.path);
  if (s.kind === 'sequence') return stageSequence(s, file, stage);
  if (!fs.existsSync(file)) {
    throw new Error(`source "${s.id}": no file ${file}`);
  }
  if (s.kind === 'sound') {
    return { id: s.id, kind: s.kind, path: file, ...EMPTY };
  }
  if (s.kind === 'footage') return stageFootage(s, file, stage);
  const pr = await probe(file);
  const url = `media/${s.id}${path.extname(file)}`;
  link(file, path.join(stage, url));
  return { id: s.id, kind: s.kind, path: file, ...EMPTY, width: pr.width,
    height: pr.height, url };
}

function percentile95(bytes: Uint8Array): number {
  const sorted = [...bytes].sort((a, b) => a - b);
  return (sorted[Math.floor(sorted.length * 0.95)] ?? 255) / 255;
}

/** Worst (95th percentile) sRGB gray of the text band of a source. */
async function bandGray(
  si: SourceInfo, stage: string, canvas: Composition['canvas'],
  a: Analysis,
): Promise<number> {
  const { y0, y1 } = a;
  const v = visibleCrop(si.width, si.height, canvas.width, canvas.height,
    a.fx, a.fy);
  const crop = `${Math.floor(v.w)}:${Math.max(1, Math.floor(v.h * (y1 - y0)))}`
    + `:${Math.floor(v.x)}:${Math.floor(v.y + v.h * y0)}`;
  const files = si.kind === 'footage' || si.kind === 'sequence'
    ? [1, Math.ceil(si.count / 2), si.count].map((i) => path.join(stage,
      si.dir, `${String(i).padStart(5, '0')}.${si.ext}`))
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
      derived[`${clip.id}.gray`] = await bandGray(si, stage, c.canvas, a);
    }
  }
  return derived;
}

function collectText(v: unknown, into: Record<string, string>): void {
  if (Array.isArray(v)) v.forEach((x) => collectText(x, into));
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.text === 'string' && (o.lang === 'en' || o.lang === 'ar')) {
      into[o.lang] = (into[o.lang] ?? '') + o.text;
    }
    Object.values(o).forEach((x) => collectText(x, into));
  }
}

/** Refuses a composition whose text needs a glyph its fonts lack. */
export function checkGlyphs(c: Composition, base: string): void {
  const text: Record<string, string> = {};
  for (const clip of c.tracks.flatMap((t) => t.clips)) {
    collectText(clip.props, text);
    if (clip.component === 'counter') {
      const eastern = clip.props.digits === 'eastern';
      const digits = eastern ? '٠١٢٣٤٥٦٧٨٩٬٫' : '0123456789,.';
      text[eastern ? 'ar' : 'en'] = (text[eastern ? 'ar' : 'en'] ?? '')
        + digits;
    }
  }
  for (const [lang, chars] of Object.entries(text)) {
    const tests = c.fonts.filter((f) => f.lang === lang).map((f) =>
      glyphTest(path.resolve(base, f.file)));
    const missing = drawn(chars).filter((cp) => !tests.some((t) => t(cp)));
    if (missing.length > 0) {
      const list = missing.map((cp) => `${String.fromCodePoint(cp)} `
        + `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`).join(', ');
      throw new Error(`no glyph in the "${lang}" fonts for: ${list}; the `
        + 'page would fall back to another font. Choose a font that has '
        + 'them, or change the text');
    }
  }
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
  checkGlyphs(c, base);
  const derived = await analyse(c, sources, stage);
  return { composition: c, sources, derived };
}
