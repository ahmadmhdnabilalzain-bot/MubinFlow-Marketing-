// Frame sequence on a pinned canvas, scrubbed by native scroll.
import { Sequence, pickSet, supportsAvif, readCounts } from './seq.js';
import { makePainter } from './draw.js';
import { startScroll, reducedMotion, query } from './scroll.js';
import { applyBeats, BEATS } from './beats.js';
import { mountStills } from './stills.js';
import { inkOver } from './ink.js';

const MAX_GAP = 15;                // one keyframe step
const SCROLL_SVH = { 'desk-l': 480, 'desk-s': 480, phone: 300 };

function buildBeats(pin) {
  return BEATS.map((b) => {
    const el = document.createElement('section');
    el.className = 'beat';
    el.innerHTML = `<h2>${b.h}</h2>` +
      `<p>${b.p}</p>`;
    pin.append(el);
    return el;
  });
}

export async function run({ beats = true } = {}) {
  if (reducedMotion()) {
    mountStills(document.getElementById('stills'));
    window.__ready = true;
    return;
  }
  const q = query();
  const set = q.get('set') ||
    pickSet(innerWidth, innerHeight, devicePixelRatio);
  const fmt = q.get('fmt') ||
    ((await supportsAvif()) ? 'avif' : 'webp');
  const film = document.querySelector('main.film');
  film.style.height = `${SCROLL_SVH[set]}svh`;
  const pin = film.querySelector('.pin');
  const els = beats ? buildBeats(pin) : [];
  const canvas = document.getElementById('c');
  // Poster under a hidden canvas: no black flash, no wrong frame while
  // the keyframes arrive. The canvas shows on its first honest paint.
  const kind = set === 'phone' ? 'phone' : 'desk';
  const poster = `${import.meta.env.BASE_URL}seq/still/${kind}-0.webp`;
  pin.style.background = `var(--bg) url(${poster}) center / cover no-repeat`;
  canvas.style.visibility = 'hidden';
  // The first screen never waits for the sequence: its still comes first.
  const still = new Image();
  still.src = poster;
  await still.decode().catch((e) => console.error('poster', poster, e));
  // the words over the still take their ink before any frame arrives
  if (still.width) inkOver(els, pin, still);
  await readCounts();
  const seq = new Sequence({ set, ext: fmt });
  const painter = makePainter(canvas);
  let frame = 0;
  startScroll((p) => {
    frame = Math.round(p * (seq.n - 1));
    const key = Math.round(p * 149);
    applyBeats(els, key);
    seq.focus(frame);
    const at = seq.bitmaps.has(frame) ? frame : seq.nearestIndex(frame);
    // Never paint a frame far from the playhead: keep the poster.
    const near = Math.abs(at - frame) <= MAX_GAP;
    if (near && painter.paint(seq.bitmaps.get(at))) {
      canvas.style.visibility = 'visible';
    }
    const shown = seq.bitmaps.get(at);
    if (near && shown) inkOver(els, pin, shown);
    window.__seq = { set, fmt, frame, painted: near ? at : 0, bytes: seq.bytes,
      decodeMs: seq.decodeMs };
  });
  addEventListener('resize', () => painter.reset());
  await seq.fetchAll();
  window.__ready = true;
}
