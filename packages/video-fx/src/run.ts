// A clip in, a clip out: decode, image effect, previous-frame move,
// H.264. Frames stream through, so a long clip never sits in memory.
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { marketingRender } from '@payroll/marketing-image-effects';
import { decodeFrames, fitEven } from './decode';
import { VideoEncoder } from './encode';
import { FrameHistory } from './history';
import { type StepContext, videoFxPreset } from './presets';
import { type ClipInfo, probeClip } from './tool';
import { ffLimit } from '../../../tools/lib/ff-limit.mjs';

export interface VideoFxOptions {
  input: string;
  output: string;
  /** One of VIDEO_FX_PRESETS. */
  preset: string;
  /** Widest picture to work at: the effects run in script, so a
   * smaller picture is faster. */
  maxWidth?: number;
  fps?: number;
  /** Stop after this many frames. */
  limit?: number;
  ffmpeg?: string;
  ffprobe?: string;
}

export interface VideoFxResult {
  output: string;
  preset: string;
  source: ClipInfo;
  width: number;
  height: number;
  fps: number;
  frames: number;
}

export async function runVideoFx(o: VideoFxOptions): Promise<VideoFxResult> {
  const preset = videoFxPreset(o.preset);
  const source = await probeClip(o.input, o.ffprobe);
  const size = fitEven(source.width, source.height, o.maxWidth ?? 480);
  const fps = o.fps ?? (Math.round(source.fps * 100) / 100 || 24);
  const enc = new VideoEncoder(o.output, { ...size, fps,
    seconds: o.limit ? o.limit / fps : source.durationS,
    ...(o.ffmpeg ? { ffmpeg: o.ffmpeg } : {}) });
  const history = new FrameHistory(preset.depth);
  const ctx: StepContext = { frame: undefined as never, history,
    last: undefined, state: {} };
  let i = 0;
  try {
    for await (const raw of decodeFrames(o.input, { ...size, fps,
      ...(o.limit !== undefined ? { limit: o.limit } : {}),
      ...(o.ffmpeg ? { ffmpeg: o.ffmpeg } : {}) })) {
      const frame = preset.imageSlug
        ? marketingRender(preset.imageSlug, raw, {}, i / fps).raster : raw;
      history.push(frame);
      ctx.frame = frame;
      ctx.last = preset.step(ctx);
      await enc.write(ctx.last);
      i++;
    }
    await enc.close();
  } catch (e) {
    // Half a film is not left behind, and the first fault is the one told.
    await enc.abort();
    if (enc.frames > 0 && resolve(o.output) !== resolve(o.input)) {
      rmSync(o.output, { force: true });
    }
    throw e;
  }
  return { output: o.output, preset: preset.id, source, ...size, fps,
    frames: enc.frames };
}
