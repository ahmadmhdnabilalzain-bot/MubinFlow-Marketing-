// The mean of equally sized PNG frames (motion blur from sub-frames,
// or the downsample of a supersampled frame), as one PNG. The same
// picture as media.averagePngs; only the PNG is written at the fastest
// zlib level, and the sub-frames go in as one stream.
import { spawn } from 'node:child_process';

export function averageFast(
  pngs: Buffer[], size: { w: number; h: number } | null,
): Promise<Buffer> {
  const n = pngs.length;
  const mix = n > 1 ? [`tmix=frames=${n}`, `select=eq(n\\,${n - 1})`] : [];
  const fit = size ? [`scale=${size.w}:${size.h}:flags=lanczos`] : [];
  const vf = [...mix, ...fit, 'format=rgb24'].join(',');
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe',
      '-framerate', '30', '-i', '-', '-vf', vf, '-frames:v', '1',
      '-compression_level', '1', '-f', 'image2pipe', '-c:v', 'png', '-']);
    const chunks: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => chunks.push(c));
    p.on('error', reject);
    p.on('close', (code) => (code === 0
      ? resolve(Buffer.concat(chunks))
      : reject(new Error('ffmpeg failed averaging frames'))));
    p.stdin.on('error', () => undefined);
    p.stdin.end(Buffer.concat(pngs));
  });
}
