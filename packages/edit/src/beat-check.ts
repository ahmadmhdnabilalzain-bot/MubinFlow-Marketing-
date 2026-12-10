// Do the cuts of an edit sit on the beat grid? The bar from the study
// is within 40 ms on 90 per cent of cuts.
import { ff } from "./ff";

export type BeatSpec = { bpm: number; fps: number; offsetFrames?: number };

export type CutOffset = { frame: number; beat: number; ms: number };

/** Frame of beat n; each beat is rounded from its exact time. */
export const beatFrame = (n: number, s: BeatSpec): number =>
  Math.round((s.offsetFrames ?? 0) + (n * 60 * s.fps) / s.bpm);

/** For each cut frame: the nearest beat and the miss in milliseconds
 * (positive when the cut comes late). */
export function cutOffsets(cuts: number[], s: BeatSpec): CutOffset[] {
  const per = (60 * s.fps) / s.bpm;
  return cuts.map((frame) => {
    const beat = Math.max(0, Math.round((frame - (s.offsetFrames ?? 0))
      / per));
    return { frame, beat, ms: Math.round(((frame - beatFrame(beat, s))
      / s.fps) * 1000) };
  });
}

export type BeatReport = { cuts: CutOffset[]; within: number;
  share: number; pass: boolean };

/** Share of cuts within `limitMs`; passes at `need` (default 0.9). */
export function beatReport(cuts: number[], s: BeatSpec,
  limitMs = 40, need = 0.9): BeatReport {
  const list = cutOffsets(cuts, s);
  const within = list.filter((c) => Math.abs(c.ms) <= limitMs).length;
  const share = list.length ? within / list.length : 0;
  return { cuts: list, within, share, pass: list.length > 0 && share >= need };
}

/** Cut frames of a film found by FFmpeg's scene score. A cut that is
 * a dissolve or a whip shows as a run of frames; only the first of a
 * run is returned. */
export async function cutFrames(file: string, fps: number,
  threshold = 0.3): Promise<number[]> {
  const r = await ff("ffmpeg", ["-v", "info", "-i", file, "-vf",
    `select='gt(scene,${threshold})',metadata=print:file=-`, "-an", "-f",
    "null", "-"]);
  const times = [...(r.out + r.err).matchAll(/pts_time:([\d.]+)/g)]
    .map((m) => Math.round(Number(m[1]) * fps));
  return times.filter((f, i) => i === 0 || f - (times[i - 1] as number) > 2);
}
