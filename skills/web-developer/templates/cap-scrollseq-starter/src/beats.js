// Text beats pinned to frame ranges. Opacity is a pure function of the
// frame, so copy and picture can never drift apart.
const ss = (x) => x * x * (3 - 2 * x);
const clamp = (x) => Math.min(1, Math.max(0, x));

// from/to are frame numbers on the 150 frame film; fade is in frames.
export const BEATS = [
  { from: 3, to: 38, h: 'Start here.', p: 'One line that sets the scene.' },
  { from: 42, to: 73, h: 'The move.', p: 'What the visitor sees change.' },
  { from: 77, to: 108, h: 'The detail.', p: 'The part worth a closer look.' },
  { from: 112, to: 147, h: 'The whole.', p: 'How it all fits together.' },
];

export function weight(b, frame, fade = 6, total = 150) {
  const a = clamp((frame - b.from) / fade);
  const o = clamp((b.to - frame) / fade);
  // First and last beats hold at the ends of the film.
  const inK = b.from <= 3 ? 1 : ss(a);
  const outK = b.to >= total - 3 ? 1 : ss(o);
  return Math.min(inK, outK);
}

// Beats must be separated and long enough to read: a build-time test.
export function checkBeats(beats = BEATS, fade = 6) {
  const bad = [];
  beats.forEach((b, i) => {
    if (b.to - b.from < fade * 2) bad.push(`beat ${i} too short`);
    const next = beats[i + 1];
    if (next && next.from <= b.to) bad.push(`beat ${i} overlaps next`);
  });
  return bad;
}

export function applyBeats(els, frame, fade = 6, total = 150) {
  els.forEach((el, i) => {
    const w = weight(BEATS[i], frame, fade, total);
    el.style.opacity = w.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - w) * 18).toFixed(1)}px, 0)`;
    el.style.visibility = w > 0.001 ? 'visible' : 'hidden';
  });
}
