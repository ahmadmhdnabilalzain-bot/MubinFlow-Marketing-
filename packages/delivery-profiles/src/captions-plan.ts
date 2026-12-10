// The burnt-in caption plan: what to draw and when, with no pixels
// chosen. The edit package draws it later at any size from one piece
// of content, so the plan holds lines, times, frames, direction and
// word times (for a highlight that follows the voice), and the line
// length the drawing must fit. Position and style are the drawer's.
import type { CaptionLimits, Cue } from "./captions-types";

export type PlanItem = {
  startSeconds: number; endSeconds: number;
  /** First frame shown, and the first frame not shown. */
  startFrame: number; endFrame: number;
  lines: string[]; direction: "ltr" | "rtl";
  align: "center";
  words: { text: string; startSeconds: number; endSeconds: number }[];
};
export type BurnPlan = {
  fps: number; maxCharsPerLine: number; maxLines: number;
  items: PlanItem[];
};

/** The plan for `cues` at `fps` frames a second. A caption is on for
 * at least one frame. */
export function burnInPlan(cues: Cue[], fps: number,
  l: CaptionLimits): BurnPlan {
  if (!(fps > 0) || !Number.isFinite(fps)) {
    throw new Error("the frame rate must be a positive number");
  }
  const items = cues.map((c): PlanItem => {
    const startFrame = Math.round(c.start * fps);
    return { startSeconds: c.start, endSeconds: c.end, startFrame,
      endFrame: Math.max(startFrame + 1, Math.round(c.end * fps)),
      lines: [...c.lines], direction: c.direction, align: "center",
      words: c.words.map((w) => ({ text: w.text, startSeconds: w.start,
        endSeconds: w.end })) };
  });
  return { fps, maxCharsPerLine: l.charsPerLine, maxLines: l.maxLines,
    items };
}
