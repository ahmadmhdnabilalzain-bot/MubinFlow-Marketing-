// The phone budget. A raymarcher pays per pixel and per step, so both
// are capped: at most PHONE_PIXELS rendered pixels (the canvas is
// scaled down on a dense screen) and at most PHONE_STEPS march steps a
// pixel (the `steps` setting, whose default is this).
export const PHONE_PIXELS = 600_000;
export const PHONE_STEPS = 48;

/** The device-pixel ratio to render at: the screen's, capped by the
 * setting, then lowered until the canvas fits the pixel budget. */
export function budgetDpr(cssWidth: number, cssHeight: number,
  deviceDpr: number, maxDpr: number, maxPixels = PHONE_PIXELS): number {
  const area = Math.max(1, cssWidth * cssHeight);
  const fit = Math.sqrt(maxPixels / area);
  return Math.max(0.5, Math.min(deviceDpr, maxDpr, fit));
}

export type CanvasSize = { width: number; height: number; dpr: number };

/** The canvas to render at. Rounded to whole pixels, then rounded down
 * if rounding up took it over the pixel budget (527 x 1140 is 600 780). */
export function budgetSize(cssWidth: number, cssHeight: number,
  deviceDpr: number, maxDpr: number): CanvasSize {
  const dpr = budgetDpr(cssWidth, cssHeight, deviceDpr, maxDpr);
  const round = Math.max(1, Math.round(cssWidth * dpr))
    * Math.max(1, Math.round(cssHeight * dpr)) <= PHONE_PIXELS
    ? Math.round : Math.floor;
  return { width: Math.max(1, round(cssWidth * dpr)),
    height: Math.max(1, round(cssHeight * dpr)), dpr };
}
