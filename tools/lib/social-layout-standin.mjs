// A stand-in design document for tests and the rehearsal: a sound,
// plain layout, one frame or several. Never used for a client.
const box = (x, y, w, h) => ({ x, y, w, h });

const frame = (i) => ({ ground: i % 2 ? 'light' : 'dark',
  text: { box: box(72, i % 2 ? 200 : 420, 936, 700),
    valign: i % 2 ? 'top' : 'bottom', stack: [
      { slot: 'headline', size: 120 }, { slot: 'support', size: 36 }] },
  mark: { corner: 'top-start', size: 34 } });

export const standInDoc = (n) => ({ v: 1,
  frames: Array.from({ length: n }, (_x, i) => frame(i)) });
