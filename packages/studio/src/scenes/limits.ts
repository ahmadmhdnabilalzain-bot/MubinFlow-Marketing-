// Limits on what a scene may be and cost. The caller gives them; the
// defaults are for a service that runs one job at a time.
import fs from 'node:fs';
import path from 'node:path';
import type { SceneLimits, SceneRefusal, VideoSpec } from './types';
import { filmSizeProblem } from '../../../../org/film-sizes.mjs';

export const DEFAULT_LIMITS: SceneLimits = {
  maxBytes: 64 * 1024 * 1024,
  maxFiles: 400,
  maxSeconds: 180,
  maxFrames: 10800,
  maxSide: 1920,
  seekMs: 8000,
  jobMs: 30 * 60 * 1000,
};

export const limitsOf = (given?: Partial<SceneLimits>): SceneLimits =>
  ({ ...DEFAULT_LIMITS, ...given });

/** Bytes and file count of a folder, never following links out. */
export function folderSize(dir: string): { bytes: number; files: number } {
  let bytes = 0;
  let files = 0;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop() as string;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile()) {
        files += 1;
        bytes += fs.statSync(p).size;
      }
    }
  }
  return { bytes, files };
}

/** Refusals for a folder that is too large before anything runs. */
export function checkFolder(dir: string, l: SceneLimits): SceneRefusal[] {
  const { bytes, files } = folderSize(dir);
  const out: SceneRefusal[] = [];
  if (bytes > l.maxBytes) {
    out.push({ code: 'limit-size', message: `the scene folder is ${bytes}`
      + ` bytes; the limit is ${l.maxBytes}` });
  }
  if (files > l.maxFiles) {
    out.push({ code: 'limit-files', message: `the scene folder holds `
      + `${files} files; the limit is ${l.maxFiles}` });
  }
  return out;
}

/** Refusals for a page's own claim about its size and length. */
export function checkSpec(
  v: VideoSpec, fps: number, l: SceneLimits,
): SceneRefusal[] {
  const out: SceneRefusal[] = [];
  const frames = Math.round(v.duration * fps);
  if (Math.max(v.w, v.h) > l.maxSide) {
    out.push({ code: 'limit-side', message: `canvas ${v.w}x${v.h}: the `
      + `longest side may be ${l.maxSide} pixels` });
  }
  const big = filmSizeProblem(v.w, v.h);
  if (big) out.push({ code: 'limit-side', message: big });
  if (v.duration > l.maxSeconds) {
    out.push({ code: 'limit-seconds', message: `duration ${v.duration} s`
      + `; the limit is ${l.maxSeconds} s` });
  }
  if (frames > l.maxFrames) {
    out.push({ code: 'limit-frames', message: `${frames} frames at ${fps}`
      + `; the limit is ${l.maxFrames}` });
  }
  return out;
}
