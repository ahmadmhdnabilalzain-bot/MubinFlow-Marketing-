// How far a picture moves between sub-frames: the mean difference of
// each neighbouring pair, measured on small gray copies, one ffmpeg
// run for the whole set.
import { spawn } from 'node:child_process';

const W = 96;
const H = 54;

/** Mean absolute difference (0 to 1) of each neighbouring pair. */
export function stepDifferences(pngs: Buffer[]): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe',
      '-framerate', '30', '-i', '-', '-vf',
      `tblend=all_mode=difference,scale=${W}:${H}:flags=area,format=gray`,
      '-f', 'rawvideo', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    p.on('close', (code) => {
      if (code !== 0) return reject(new Error('ffmpeg failed measuring'));
      const all = Buffer.concat(chunks);
      const out: number[] = [];
      for (let i = 0; i < pngs.length - 1; i++) {
        let sum = 0;
        for (let k = 0; k < W * H; k++) sum += all[i * W * H + k] ?? 0;
        out.push(sum / (W * H * 255));
      }
      resolve(out);
    });
    p.stdin.on('error', () => undefined);
    p.stdin.end(Buffer.concat(pngs));
  });
}
