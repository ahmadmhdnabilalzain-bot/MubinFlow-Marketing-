// ffmpeg for the generated film's local joins (free).
import { spawnSync } from 'node:child_process';

export const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args],
    { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr.slice(0, 300)}`);
};
