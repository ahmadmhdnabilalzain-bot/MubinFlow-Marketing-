// Reads a picture file into a float raster through ffmpeg, and writes
// one as PNG. Live runs only; the package itself reads no files.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

export function readPicture(file, width = 582) {
  const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0',
    file]).toString().trim().split(',').map(Number);
  const w = width, h = Math.round(((probe[1] ?? 1) * w) / (probe[0] ?? 1));
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf',
    `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
  { maxBuffer: 1 << 28 });
  return { width: w, height: h, rgba: new Uint8Array(raw) };
}

export const writeFile = (file, bytes) => fs.writeFileSync(file,
  Buffer.from(bytes));
