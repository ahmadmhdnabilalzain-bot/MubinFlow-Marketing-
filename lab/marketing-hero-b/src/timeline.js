// Scroll progress -> state. Own keyframes, no animation library.
// One track per value: [time, value, ease] with times in 0..TOTAL.
export const TOTAL = 9.4;
const io = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
const out = (t) => 1 - (1 - t) ** 2;
const inn = (t) => t * t;
const lin = (t) => t;

const TRACKS = {
  conv: [[0.8, 0], [1.9, 1, io]],
  stage: [[0.8, 0], [1.9, 1, io], [2.6, 1], [3.6, 2, io], [4.2, 2],
    [5.2, 3, io], [5.6, 3], [6.7, 4, io]],
  zoom: [[0.8, 0], [2.0, 1, io]],
  offX: [[0.8, 1], [2.0, 0.55, io], [5.6, 0.55], [6.7, 0, io]],
  lift: [[5.6, 0], [6.7, 1, io], [8.1, 1], [8.9, 0, lin]],
  dim: [[8.1, 1], [8.9, 0.1, lin]],
};

export function evalTracks(u, S) {
  for (const [k, kf] of Object.entries(TRACKS)) {
    let v = kf[0][1];
    for (let i = 1; i < kf.length; i++) {
      const [t0, v0] = kf[i - 1], [t1, v1, e = lin] = kf[i];
      if (u >= t1) v = v1;
      else { if (u > t0) v = v0 + (v1 - v0) * e((u - t0) / (t1 - t0));
        break; }
    }
    S[k] = v;
  }
}

// Panel windows: [element, appear, disappear or 0 to stay].
export function panelAlpha(u, at, off) {
  const a = out(Math.min(1, Math.max(0, (u - at) / 0.35)));
  const b = off ? inn(Math.min(1, Math.max(0, (u - off) / 0.3))) : 0;
  return { o: a * (1 - b), y: (1 - a) * 28 - b * 28 };
}

export function makePanels(story) {
  const c = story.querySelectorAll('.chap');
  const P = [
    [story.querySelector('.hero'), -1, 0.55, 0.5],
    [c[0], 1.9, 0, 2.9], [c[1], 3.6, 0, 4.5], [c[2], 5.2, 0, 5.9],
    [c[3], 6.7, 0, 8.2],
    [story.querySelector('.approve'), 6.9, 0, 8.2],
    [story.querySelector('.end'), 8.9, 0, 0],
  ];
  return (u) => P.forEach(([el, at, hideAt, off]) => {
    let o, y;
    if (at < 0) {
      const b = inn(Math.min(1, Math.max(0, (u - hideAt) / off)));
      o = 1 - b; y = -40 * b;
    } else ({ o, y } = panelAlpha(u, at, off));
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.transform = `translateY(${y.toFixed(1)}px)`;
  });
}
