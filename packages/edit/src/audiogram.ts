// An audiogram: a sound file made into a video with a moving waveform
// (FFmpeg's showwaves) over a solid colour or a still image. The sound
// is carried through; its loudness is measured before and after and
// the video's length is measured against the sound's.
import { CLASSES, assertRate } from '../../../tools/lib/frame-rate.mjs';
import { rgbTo709 } from "../../../tools/lib/rec709.mjs";
import { ffmpeg } from "./ff";
import { loudnessOf, probeSource } from "./probe";

export const AUDIOGRAM_SIZES = {
  "1080x1920": { w: 1080, h: 1920 },
  "1080x1080": { w: 1080, h: 1080 },
  "1920x1080": { w: 1920, h: 1080 } } as const;
export type AudiogramSize = keyof typeof AUDIOGRAM_SIZES;

export type AudiogramOptions = {
  size: AudiogramSize;
  background: { colour: string } | { image: string };
  wave: {
    colour: string;
    /** The wave's centre, as a fraction of the picture's height. */
    position: number;
    /** The wave's height in pixels. */
    height: number;
  };
  fps?: number;
};

export type AudiogramResult = {
  output: string; size: AudiogramSize; fps: number;
  soundSeconds: number; videoFrames: number; videoSeconds: number;
  loudness: { beforeLufs: number; afterLufs: number; diffLu: number };
  checks: { loudnessWithinHalfLu: boolean; durationWithinOneFrame: boolean };
};

const LOUDNESS_LU = 0.5;
const HEX = /^#[0-9a-fA-F]{6}$/;

function ffColour(c: string, what: string): string {
  if (!HEX.test(c)) throw new Error(`${what} must be #rrggbb, got "${c}"`);
  return `0x${c.slice(1)}`;
}

function waveBox(o: AudiogramOptions, frameH: number) {
  const { position, height } = o.wave;
  const top = Math.round(position * frameH - height / 2);
  if (!(height > 0) || top < 0 || top + height > frameH) {
    throw new Error(`a wave ${height} px high centred at ${position} of `
      + `the picture does not fit the ${frameH} px height`);
  }
  return { top, height: Math.round(height) };
}

function graph(o: AudiogramOptions, seconds: number, fps: number) {
  const { w, h } = AUDIOGRAM_SIZES[o.size];
  const box = waveBox(o, h);
  const bg = "colour" in o.background
    ? `color=c=${ffColour(o.background.colour, "background colour")}`
      + `:s=${w}x${h}:r=${fps}:d=${seconds}[bg]`
    : `[1:v]scale=${w}:${h}:force_original_aspect_ratio=increase,`
      + `crop=${w}:${h},setsar=1,fps=${fps}[bg]`;
  return [bg, `[0:a]showwaves=s=${w}x${box.height}:mode=cline:rate=${fps}:`
    + `draw=full:colors=${ffColour(o.wave.colour, "wave colour")}[wave]`,
  `[bg][wave]overlay=x=0:y=${box.top}:shortest=1,${rgbTo709()}[v]`]
    .join(";");
}

/** Makes the audiogram. Throws with the reason if the sound is silent,
 * the wave does not fit, a colour is malformed, or the measured
 * loudness or length is off. */
export async function makeAudiogram(sound: string, output: string,
  o: AudiogramOptions): Promise<AudiogramResult> {
  const fps = o.fps ?? CLASSES.animation.deliver;
  assertRate("animation", fps);
  const src = await probeSource(sound);
  if (!src.audio || !src.loudness) {
    throw new Error(`${sound} has no sound that can be measured`);
  }
  const image = "image" in o.background
    ? ["-loop", "1", "-framerate", String(fps), "-i", o.background.image]
    : [];
  await ffmpeg(["-i", sound, ...image, "-filter_complex",
    graph(o, src.seconds, fps), "-map", "[v]", "-map", "0:a", "-t",
    String(src.seconds), "-c:v", "libx264", "-preset", "medium", "-crf",
    "20", "-r", String(fps), "-c:a", "aac", "-b:a", "192k",
    "-movflags", "+faststart", output]);
  return verify(output, o, src.seconds, src.loudness.integrated, fps);
}

async function verify(output: string, o: AudiogramOptions,
  soundSeconds: number, before: number, fps: number)
  : Promise<AudiogramResult> {
  const out = await probeSource(output);
  const after = out.loudness?.integrated;
  if (after === undefined) throw new Error("the output has no sound");
  const diff = Math.abs(after - before);
  const videoFrames = out.video?.frames ?? 0;
  const videoSeconds = videoFrames / fps;
  const durationOk = Math.abs(videoSeconds - soundSeconds) <= 1 / fps;
  if (diff > LOUDNESS_LU) throw new Error(`the sound changed by `
    + `${diff.toFixed(2)} LU (limit ${LOUDNESS_LU}): ${before} to ${after}`);
  if (!durationOk) throw new Error(`the video is ${videoSeconds} s but `
    + `the sound is ${soundSeconds} s (more than one frame apart)`);
  return { output, size: o.size, fps, soundSeconds, videoFrames,
    videoSeconds, loudness: { beforeLufs: before, afterLufs: after,
      diffLu: diff },
    checks: { loudnessWithinHalfLu: true, durationWithinOneFrame: true } };
}
