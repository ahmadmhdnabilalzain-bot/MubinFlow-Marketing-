// Where a recording lands on a device screen. The screen has its own
// shape (width over height); the recording has another. `cover`
// fills the screen and trims the overflow, `top` does the same but
// keeps the top edge (a page capture shows its head), `contain` shows
// the whole recording with bars of the bar colour.

export type ScreenFit = "cover" | "contain" | "top";
export const SCREEN_FITS: readonly ScreenFit[] = ["cover", "contain",
  "top"];

export type FitRect = {
  /** The part of the recording to draw, in its pixels. */
  sx: number; sy: number; sw: number; sh: number;
  /** Where it goes on the screen canvas, in that canvas' pixels. */
  dx: number; dy: number; dw: number; dh: number;
};

/** The two rectangles for drawing a `sw` x `sh` recording on a
 * `dw` x `dh` screen canvas. */
export function screenFitRect(sw: number, sh: number, dw: number,
  dh: number, fit: ScreenFit): FitRect {
  if (!(sw > 0 && sh > 0 && dw > 0 && dh > 0)) {
    throw new Error("mockup-screen: sizes must be above zero");
  }
  const sa = sw / sh, da = dw / dh;
  if (fit === "contain") {
    const w = sa > da ? dw : dh * sa, h = sa > da ? dw / sa : dh;
    return { sx: 0, sy: 0, sw, sh, dx: (dw - w) / 2, dy: (dh - h) / 2,
      dw: w, dh: h };
  }
  const w = sa > da ? sh * da : sw, h = sa > da ? sh : sw / da;
  const sx = (sw - w) / 2;
  const sy = fit === "top" ? 0 : (sh - h) / 2;
  return { sx, sy, sw: w, sh: h, dx: 0, dy: 0, dw, dh };
}
