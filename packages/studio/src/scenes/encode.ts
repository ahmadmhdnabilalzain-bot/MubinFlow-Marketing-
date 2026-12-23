// Encoding as render.ts does (libx264, yuv420p, faststart), with the
// colour tags for BT.709 set explicitly, in chunks: each chunk is its
// own ffmpeg run, joined by stream copy, so a long film never rests on
// one process.
import { TAG_709 } from '../../../../tools/lib/rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { run } from '../media';

export interface EncodeSpec {
  fps: number;
  chunkFrames: number;
  /** x264 constant rate factor and preset. */
  crf: number;
  preset: string;
}

const FILTER = 'scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=bicubic+accurate_rnd'
  + '+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,'
  + TAG_709;

export const COLOUR_TAGS = ['-colorspace', 'bt709', '-color_primaries',
  'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

function start(spec: EncodeSpec, out: string): ChildProcess {
  return spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe',
    '-framerate', String(spec.fps), '-i', '-', '-vf', FILTER, '-c:v',
    'libx264', '-preset', spec.preset, '-crf', String(spec.crf),
    '-pix_fmt', 'yuv420p', ...COLOUR_TAGS, '-x264-params',
    'colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off',
    '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
}

export class ChunkEncoder {
  private chunks: string[] = [];
  private cur: ChildProcess | null = null;
  private procs: ChildProcess[] = [];
  private done: Promise<void>[] = [];
  private count = 0;
  constructor(private spec: EncodeSpec, private dir: string) {}

  private open(): void {
    const file = path.join(this.dir, `chunk-${this.chunks.length}.mp4`);
    this.chunks.push(file);
    const p = start(this.spec, file);
    p.stdin?.on('error', () => undefined);
    const ended = new Promise<void>((res, rej) => {
      const fail = () => rej(new Error('ffmpeg encode failed'));
      p.on('error', fail);
      p.on('close', (c) => (c === 0 ? res() : fail()));
    });
    // Read by push and finish; marked handled until then.
    ended.catch(() => undefined);
    this.done.push(ended);
    this.procs.push(p);
    this.cur = p;
  }

  async push(png: Buffer): Promise<void> {
    if (!this.cur || this.count % this.spec.chunkFrames === 0) {
      this.cur?.stdin?.end();
      this.open();
    }
    this.count += 1;
    const stdin = (this.cur as ChildProcess).stdin as NodeJS.WritableStream;
    if (!stdin.write(png)) {
      // A dead ffmpeg never drains: its end is awaited as well.
      const drained = new Promise<void>((r) => stdin.once('drain', r));
      await Promise.race([drained, this.done[this.done.length - 1]]);
    }
  }

  /** Stops every ffmpeg still running and removes the chunks. */
  async abort(): Promise<void> {
    this.procs.forEach((p) => { p.kill('SIGKILL'); });
    await Promise.allSettled(this.done);
    this.chunks.forEach((c) => fs.rmSync(c, { force: true }));
  }

  /** Ends the last chunk and joins all of them into `out`. */
  async finish(out: string): Promise<number> {
    this.cur?.stdin?.end();
    await Promise.all(this.done);
    const [only] = this.chunks;
    if (this.chunks.length === 1 && only) fs.renameSync(only, out);
    else {
      const list = path.join(this.dir, 'chunks.txt');
      fs.writeFileSync(list, this.chunks.map((c) => `file '${c}'`)
        .join('\n'));
      await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe',
        '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out]);
    }
    this.chunks.forEach((c) => fs.rmSync(c, { force: true }));
    return this.count;
  }
}

/** A contact sheet of stills of one size: `columns` wide, each cell
 * `cell` pixels wide. */
export async function contactSheet(
  files: string[], out: string, columns: number, cell: number,
): Promise<void> {
  const rows = Math.ceil(files.length / columns);
  const inputs = files.flatMap((f) => ['-i', f]);
  const ins = files.map((_, i) => `[${i}:v]`).join('');
  const graph = `${ins}concat=n=${files.length}:v=1:a=0,scale=${cell}:-2,`
    + `tile=${Math.min(columns, files.length)}x${rows}:padding=4:color=black`;
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex',
    graph, '-frames:v', '1', '-q:v', '3', out]);
}
