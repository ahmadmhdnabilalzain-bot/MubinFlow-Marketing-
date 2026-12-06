// Background shapes whose boxes must stay clear of the stamp ring in S3.
// Boxes are [x, y, w, h]. tools/overlap_test.mjs checks them.
export const RING_BOX = { cx: 540, cy: 760, r: 330, stroke: 12 };

export const SKYLINE: [number, number, number, number][] = [
  [40, 1180, 90, 116],
  [150, 1140, 70, 156],
  [240, 1200, 110, 96],
  [380, 1120, 60, 176],
  [460, 1170, 100, 126],
  [590, 1150, 80, 146],
  [690, 1190, 120, 106],
  [830, 1130, 56, 166],
  [900, 1160, 100, 136],
];
// A dome and a minaret, drawn above the tallest tower at x 610 to 690.
export const DOME: [number, number, number, number] = [610, 1128, 80, 24];
export const MINARET: [number, number, number, number] = [648, 1104, 6, 46];

export const BACKGROUND_S3 = [...SKYLINE, DOME, MINARET];
