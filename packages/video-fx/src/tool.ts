// Runs FFmpeg and FFprobe and reads a clip's size, rate and length.
import { execFile } from 'node:child_process';

export class VideoFxError extends Error {}

export interface ClipInfo {
  width: number;
  height: number;
  fps: number;
  durationS: number;
  frames: number;
}

export const runTool = (cmd: string, args: string[]): Promise<string> =>
  new Promise((resolve, reject) => {
    execFile(cmd, args, { maxBuffer: 1 << 24 }, (e, out, err) => {
      if (!e) return resolve(String(out));
      const gone = (e as { code?: unknown }).code === 'ENOENT';
      reject(new VideoFxError(gone ? `${cmd} is not installed`
        : `${cmd} failed: ${String(err).slice(-300)}`));
    });
  });

const rate = (s: string): number => {
  const [a, b] = s.split('/').map(Number);
  return a && b ? a / b : Number(a) || 0;
};

/** Reads the first video stream of a clip. */
export async function probeClip(file: string, ffprobe = 'ffprobe'):
  Promise<ClipInfo> {
  const out = await runTool(ffprobe, ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,r_frame_rate,nb_read_frames,duration',
    '-of', 'json', file]);
  const s = (JSON.parse(out) as { streams?: Record<string, string>[] })
    .streams?.[0];
  if (!s) throw new VideoFxError(`no video stream in ${file}`);
  const fps = rate(s.r_frame_rate ?? '0');
  const frames = Number(s.nb_read_frames ?? 0);
  return { width: Number(s.width), height: Number(s.height), fps, frames,
    durationS: Number(s.duration) || (fps ? frames / fps : 0) };
}
