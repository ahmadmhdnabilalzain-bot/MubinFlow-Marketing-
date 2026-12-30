// ffmpeg for the generated film's local joins (free).
import { wholeOutput } from './atomic-write.mjs';
import { spawnSync } from 'node:child_process';

export const ffmpeg = (args) => {
  const r = wholeOutput(args, (a) => spawnSync('ffmpeg',
    ['-y', '-v', 'error', ...a], { encoding: 'utf8' }));
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
};
