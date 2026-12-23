// Disk of one month on the pod: working files, takes, renders. Sizes
// are inputs (bitrates of the delivery profiles); a measured month
// replaces them. Takes are kept until the piece passes its gate.
import { MIX } from "./capacity-inputs.mjs";

export const MB = 1;
/** MB of each file kind. */
export const SIZES = {
  take: 6, // 5 s 1080p vertical, ~10 Mbit/s
  shotJoin: 5, reel: 70, // 45 s reel at ~12 Mbit/s with sound
  raw4k: 14, slide: 3, motionRender: 60, motionFinal: 25,
  voice: 1, music: 2, story: 3, workFiles: 5,
};

function sums(mix, takes, shots) {
  const c = mix.cinematic, m = mix.motion;
  const kept = c * (takes * SIZES.take + shots * SIZES.shotJoin
    + SIZES.reel + SIZES.voice + SIZES.music + SIZES.workFiles)
    + m * (2 * SIZES.raw4k + SIZES.motionRender + SIZES.motionFinal
      + SIZES.workFiles)
    + mix.static * (SIZES.raw4k + 2 * SIZES.slide + SIZES.workFiles)
    + mix.carousel * (4 * (SIZES.raw4k + SIZES.slide) + SIZES.workFiles);
  const final = c * SIZES.reel + m * SIZES.motionFinal
    + mix.static * 2 * SIZES.slide + mix.carousel * 4 * SIZES.slide;
  return { kept, final };
}

/** MB of a package 2 month: kept as made, peak, finals only. The peak
 * adds the failed takes that are made and then thrown away (a third). */
export function diskPerMonth(takes = 23, shots = 9) {
  const d = sums(MIX[2], takes, shots);
  const w = sums({ ...MIX[2], motion: 0, cinematic: 16 }, takes, shots);
  return { keptMb: d.kept, peakMb: d.kept * 1.33, finalMb: d.final,
    worstPeakMb: w.kept * 1.33 };
}
