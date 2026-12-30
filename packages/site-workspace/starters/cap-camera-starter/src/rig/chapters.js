// The authored data for the camera path: one row per chapter. The author
// tool turns it into Theatre keyframes; the portrait framer reads the
// `subject` and `view` columns. Edit numbers here, then run
// `npm run author`, or open the page with ?studio and drag keys instead.
export const HOLD = 0.8; // seconds of stillness on each chapter
export const MOVE = 1.8; // seconds of travel between chapters
export const holdAt = (i) => i * (HOLD + MOVE);
export const LENGTH = holdAt(3) + HOLD;
export const stillAt = (i) => holdAt(i) + HOLD / 2;

// pos/aim: landscape camera. fp: focus point (world). key: light colour
// (linear-ish rgb 0..1), intensity, azimuth in radians. env: HDRI level.
// subject: parts the portrait framer must fit; view: its az/el angles.
export const CHAPTERS = [
  { id: 'establish', title: 'Four objects.',
    body: 'One studio, four pieces. The camera starts wide and unhurried.',
    pos: [0.6, 2.7, 11.2], aim: [0.3, 0.95, 0.2], fp: [0.3, 0.95, 0.2],
    range: 6, bokeh: 1.2, fov: 30, env: 0.9, bg: '#e9edf4', lamp: 0,
    key: { c: [0.87, 0.91, 1], i: 2.2, az: 2.24 },
    subject: 'all', view: { az: 0.1, el: 0.5 } },
  { id: 'close', title: 'Move in.',
    body: 'The camera dollies to the brass. Focus pulls and the room melts.',
    pos: [1.5, 1.5, 4.7], aim: [-0.5, 0.9, 0.45], fp: [-0.5, 0.9, 0.45],
    range: 1.4, bokeh: 6, fov: 30, env: 0.5, bg: '#efe0d0', lamp: 0,
    key: { c: [1, 0.74, 0.5], i: 3.4, az: 1.0 },
    subject: ['brass'], view: { az: 0.35, el: 0.18 } },
  { id: 'light', title: 'Light it.',
    body: 'Dusk. The lantern is the only warm thing left in the room.',
    pos: [1.3, 1.2, 4.4], aim: [1.9, 0.8, 0.6], fp: [1.15, 0.55, 0.7],
    range: 1.2, bokeh: 5, fov: 32, env: 0.25, bg: '#1b2342', lamp: 14,
    key: { c: [0.55, 0.66, 1], i: 1.6, az: 3.5 },
    subject: ['lantern', 'brass'], view: { az: -0.5, el: 0.22 } },
  { id: 'settle', title: 'Settle.',
    body: 'A last turn to the marble. The light warms to a close.',
    pos: [4.4, 2.0, 2.9], aim: [2.0, 1.05, -0.1], fp: [2.6, 1.1, -0.1],
    range: 1.8, bokeh: 3.5, fov: 30, env: 1.0, bg: '#f2e9dd', lamp: 0,
    key: { c: [1, 0.94, 0.8], i: 2.6, az: 0.4 },
    subject: ['bust', 'lantern'], view: { az: 0.5, el: 0.2 } },
];
