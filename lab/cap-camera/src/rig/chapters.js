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
  { id: 'establish', title: 'Establish.',
    body: 'A wide frame sets the room. Everything in focus, nothing rushed.',
    pos: [1.0, 3.0, 11.8], aim: [0.45, 0.9, 0.3], fp: [0.45, 0.9, 0.3],
    range: 6, bokeh: 1.2, fov: 30, env: 0.9, bg: '#e9edf4',
    key: { c: [0.87, 0.91, 1], i: 2.2, az: 2.24 },
    subject: 'all', view: { az: 0.1, el: 0.5 } },
  { id: 'close', title: 'Move in.',
    body: 'The camera dollies to the glass. Focus pulls and the room melts.',
    pos: [2.0, 1.4, 6.4], aim: [0.25, 0.8, 0.5], fp: [0.55, 0.9, 0.55],
    range: 1.3, bokeh: 6, fov: 30, env: 0.5, bg: '#efe0d0',
    key: { c: [1, 0.74, 0.5], i: 3.4, az: 1.0 },
    subject: ['glass', 'ball'], view: { az: 0.45, el: 0.2 } },
  { id: 'orbit', title: 'Come around.',
    body: 'An orbit to the other side. The light turns cold and deep.',
    pos: [-4.6, 2.2, 2.6], aim: [0.45, 1.0, -0.6], fp: [0.45, 1.2, -0.9],
    range: 1.6, bokeh: 4.5, fov: 32, env: 0.3, bg: '#1b2342',
    key: { c: [0.55, 0.66, 1], i: 2.6, az: 3.5 },
    subject: ['backdrop', 'ball'], view: { az: -0.75, el: 0.3 } },
  { id: 'settle', title: 'Settle.',
    body: 'A high, still frame on the card. The light warms to a close.',
    pos: [2.4, 6.4, 5.4], aim: [0.0, 0.2, 0.3], fp: [2.15, 0.1, 0.1],
    range: 2, bokeh: 3.5, fov: 30, env: 1.0, bg: '#f2e9dd',
    key: { c: [1, 0.94, 0.8], i: 2.6, az: 0.4 },
    subject: ['card', 'puckMesh'], view: { az: 0.25, el: 1.0 } },
];
