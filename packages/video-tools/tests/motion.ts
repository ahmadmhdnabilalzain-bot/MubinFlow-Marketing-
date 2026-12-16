// Clips with a known motion fault, made with FFmpeg lavfi.
import { ff } from "./media";

const BASE = "color=c=black:s=320x180:r=30:d=3[bg];" +
  "color=c=white:s=40x40:r=30:d=3[box];";

/** A white box moving along x(n); lossless so still frames are exact. */
export function box(path: string, x: string): string {
  ff(["-f", "lavfi", "-i", "nullsrc=s=1x1:d=0.1", "-filter_complex",
    `${BASE}[bg][box]overlay=x='${x}':y=70:eval=frame,format=yuv420p`,
    "-c:v", "libx264", "-crf", "0", path]);
  return path;
}

/** Cubic ease-out over 1.2 s, then still: a clean move. */
export const EASED = "20+240*(1-pow(1-min(t/1.2,1),3))";
/** Constant speed over 1.2 s, then still: a dead stop at full speed. */
export const DEAD = "20+240*min(t/1.2,1)";
/** Slow constant move, one frame thrown 80 px off at frame 45
 * (overlay counts frames from 1). */
export const POP = "10+2.5*(n-1)+80*between(n-1,45,45)";
/** A move that holds each position for four frames. */
export const STEPPED = "10+10*floor((n-1)/4)";
